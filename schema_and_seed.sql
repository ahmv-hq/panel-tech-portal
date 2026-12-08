-- ========================================================
-- PANEL TECH INTERNATIONAL LLC · PRODUCTION DATABASE SCHEMA
-- Hardened Schema with Agency RBAC, Column Grants & Zero Data Overflow
-- ========================================================

-- 1. Agency Operator Allowlist (Prevents unauthorized self-signups from accessing internal ops)
DROP TABLE IF EXISTS public.agency_members CASCADE;

CREATE TABLE public.agency_members (
    user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email TEXT UNIQUE NOT NULL,
    role TEXT NOT NULL DEFAULT 'operator' CHECK (role IN ('admin', 'operator')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.agency_members ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.agency_members FROM PUBLIC, anon, authenticated;
GRANT SELECT ON public.agency_members TO authenticated;

CREATE POLICY "Users can read own agency membership"
ON public.agency_members
FOR SELECT
TO authenticated
USING (auth.uid() = user_id);

CREATE OR REPLACE FUNCTION public.is_agency_member()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
    SELECT EXISTS (
        SELECT 1
        FROM public.agency_members m
        WHERE m.user_id = auth.uid()
    );
$$;

REVOKE ALL ON FUNCTION public.is_agency_member() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.is_agency_member() TO authenticated;

-- 2. Create Master Milestones Table
DROP TABLE IF EXISTS public.project_milestones CASCADE;

CREATE TABLE public.project_milestones (
    id VARCHAR(32) PRIMARY KEY,
    step_num INT NOT NULL,
    week VARCHAR(64) NOT NULL,
    week_index INT NOT NULL CHECK (week_index BETWEEN 0 AND 4),
    timeline VARCHAR(128) NOT NULL,
    deliverable VARCHAR(128) NOT NULL,
    tag VARCHAR(64) NOT NULL,
    title TEXT NOT NULL,
    status VARCHAR(32) NOT NULL DEFAULT 'not-started'
        CHECK (status IN ('not-started', 'in-progress', 'in-review', 'completed')),
    short_desc TEXT NOT NULL,
    business_value TEXT NOT NULL,
    client_action TEXT NOT NULL,
    -- Internal fields (Strictly hidden from anon & client_safe_milestones)
    human_rationale TEXT,
    action_guide JSONB DEFAULT '[]'::jsonb,
    copy_templates JSONB DEFAULT '[]'::jsonb,
    claude_instructions TEXT,
    links JSONB DEFAULT '[]'::jsonb,
    checklist JSONB DEFAULT '[]'::jsonb,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Enforce checklist item immutability (only `done` booleans may toggle) and server timestamp
CREATE OR REPLACE FUNCTION public.enforce_milestone_update_integrity()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    sanitized JSONB;
BEGIN
    NEW.updated_at := NOW();
    IF NEW.checklist IS NULL OR jsonb_typeof(NEW.checklist) <> 'array' THEN
        RAISE EXCEPTION 'checklist must be a JSON array';
    END IF;

    SELECT COALESCE(
        jsonb_agg(
            jsonb_build_object(
                'id', old_item->>'id',
                'text', old_item->>'text',
                'done', COALESCE(
                    (
                        SELECT (new_item->>'done')::boolean
                        FROM jsonb_array_elements(NEW.checklist) AS new_item
                        WHERE new_item->>'id' = old_item->>'id'
                          AND jsonb_typeof(new_item->'done') = 'boolean'
                        LIMIT 1
                    ),
                    COALESCE((old_item->>'done')::boolean, false)
                )
            )
            ORDER BY ord
        ),
        '[]'::jsonb
    )
    INTO sanitized
    FROM jsonb_array_elements(OLD.checklist) WITH ORDINALITY AS t(old_item, ord);

    NEW.checklist := sanitized;
    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_enforce_milestone_update_integrity ON public.project_milestones;
CREATE TRIGGER trg_enforce_milestone_update_integrity
BEFORE UPDATE ON public.project_milestones
FOR EACH ROW
EXECUTE FUNCTION public.enforce_milestone_update_integrity();

-- 3. Internal Guardrails & Commercial Metadata (Authenticated Agency Only)
DROP TABLE IF EXISTS public.project_guardrails CASCADE;

CREATE TABLE public.project_guardrails (
    id VARCHAR(32) PRIMARY KEY,
    sort_order INT NOT NULL,
    title TEXT NOT NULL,
    context TEXT NOT NULL,
    operating_procedure TEXT NOT NULL,
    status_label VARCHAR(64) NOT NULL,
    severity VARCHAR(16) NOT NULL CHECK (severity IN ('critical', 'warning', 'safe'))
);

ALTER TABLE public.project_guardrails ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.project_guardrails FROM PUBLIC, anon, authenticated;
GRANT SELECT ON public.project_guardrails TO authenticated;

CREATE POLICY "Agency members read guardrails"
ON public.project_guardrails
FOR SELECT
TO authenticated
USING (public.is_agency_member());

DROP TABLE IF EXISTS public.project_meta CASCADE;

CREATE TABLE public.project_meta (
    key VARCHAR(64) PRIMARY KEY,
    value JSONB NOT NULL
);

ALTER TABLE public.project_meta ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.project_meta FROM PUBLIC, anon, authenticated;
GRANT SELECT ON public.project_meta TO authenticated;

CREATE POLICY "Agency members read project metadata"
ON public.project_meta
FOR SELECT
TO authenticated
USING (public.is_agency_member());

-- 4. Create Client-Safe View (Enforces ZERO DATA OVERFLOW to anon/client)
CREATE OR REPLACE VIEW public.client_safe_milestones
WITH (security_invoker = false) AS
SELECT 
    id,
    step_num,
    week,
    week_index,
    timeline,
    deliverable,
    tag,
    title,
    status,
    short_desc,
    business_value,
    client_action,
    updated_at
FROM public.project_milestones
ORDER BY step_num ASC;

REVOKE ALL ON public.client_safe_milestones FROM PUBLIC, anon, authenticated;
GRANT SELECT ON public.client_safe_milestones TO anon, authenticated;

-- 5. Configure Row-Level Security & Column-Level Grants on project_milestones
ALTER TABLE public.project_milestones ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.project_milestones FROM PUBLIC, anon, authenticated;
GRANT SELECT ON public.project_milestones TO authenticated;
GRANT UPDATE (status, checklist, updated_at) ON public.project_milestones TO authenticated;

CREATE POLICY "Agency members read milestones"
ON public.project_milestones
FOR SELECT
TO authenticated
USING (public.is_agency_member());

CREATE POLICY "Agency members update milestones"
ON public.project_milestones
FOR UPDATE
TO authenticated
USING (public.is_agency_member())
WITH CHECK (public.is_agency_member());

-- 6. Enable Supabase Realtime Replication (Protected by RLS: streams only to agency_members)
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1
        FROM pg_publication_tables
        WHERE pubname = 'supabase_realtime'
          AND schemaname = 'public'
          AND tablename = 'project_milestones'
    ) THEN
        ALTER PUBLICATION supabase_realtime ADD TABLE public.project_milestones;
    END IF;
END $$;

-- 7. Seed all 21 Verified Milestones

INSERT INTO public.project_milestones (
    id, step_num, week, week_index, timeline, deliverable, tag, title, status, short_desc, business_value, client_action, human_rationale, action_guide, copy_templates, claude_instructions, links, checklist
) VALUES (
    'STEP-01',
    1,
    'Days 1-3 (Immediate)',
    0,
    'Target: Days 1-3 (Immediate)',
    'Onboarding & Governance',
    'Governance',
    'Get the Official Company Name & Registration',
    'not-started',
    'Collect the Commercial Registration and lock in the correct company name everywhere.',
    'Ensures uniform legal naming across all search engines and directories, preventing account rejection by Google and Meta.',
    'Share copy of Commercial Registration (CR)',
    'The website spells the company name three different ways: Panel Tech, Paneltech, and PTI. Google and Meta will reject our applications if the name doesn''t match the official registration papers exactly. We need one correct name and we need it first.',
    '["Ask Panel Tech for a clear scan of their Commercial Registration (CR).", "Confirm the exact official name in English and Arabic as it appears on the CR.", "Write down the CR number, registration date, and listed activities in context.md.", "Use this exact name on LinkedIn, Google, WhatsApp, and the website \u2014 no variations."]'::jsonb,
    '[{"label": "Message to Send the Client", "content": "Hi Panel Tech Team,\n\nTo make sure Google and Meta approve our applications without delays, we need a clear copy of your Commercial Registration (CR). Could you please send it as a PDF or photo?\n\nAlso, please confirm the official company name \u2014 both in English and Arabic \u2014 exactly as it appears on the CR. This helps us keep everything consistent across LinkedIn, Google, and WhatsApp.\n\nThank you!"}]'::jsonb,
    'Save the confirmed name and CR number into context.md Section 1. Rule: Never use ''Paneltech'' as one word or ''PTI'' as the main brand name in public content.',
    '[{"label": "Pre-Requisites Doc (Section 6.1)", "url": "#"}, {"label": "Delivery Plan PDF (Page 4)", "url": "#"}]'::jsonb,
    '[{"id": "c-01-1", "text": "Received Commercial Registration copy", "done": false}, {"id": "c-01-2", "text": "Confirmed official English name", "done": false}, {"id": "c-01-3", "text": "Confirmed official Arabic name", "done": false}, {"id": "c-01-4", "text": "Saved details into context.md", "done": false}]'::jsonb
);
INSERT INTO public.project_milestones (
    id, step_num, week, week_index, timeline, deliverable, tag, title, status, short_desc, business_value, client_action, human_rationale, action_guide, copy_templates, claude_instructions, links, checklist
) VALUES (
    'STEP-02',
    2,
    'Days 1-3 (Immediate)',
    0,
    'Target: Days 1-3 (Immediate)',
    'Onboarding & Governance',
    'Governance',
    'Clarify the Real Factory Capacity',
    'not-started',
    'The website shows two different production numbers. We need the true, provable figure before publishing anything.',
    'Ensures all marketing statements and engineering proposals reflect verified, legally provable factory capacity.',
    'Confirm verified daily manufacturing capacity',
    'The homepage says Panel Tech produces 10,000 square meters per day, but another section says 1,050. If we publish a wrong number, it damages credibility with contractors and engineers who check these claims.',
    '["Bring this up as a priority item during the kickoff call.", "Ask which number is the verified, provable daily capacity from the Barka factory.", "Find out if 10,000 m\u00b2 is the total installed capacity and 1,050 m\u00b2 is the sandwich panel line specifically.", "Lock the approved number into context.md so all future content uses the right figure."]'::jsonb,
    '[{"label": "Question to Ask in the Kickoff", "content": "Quick question about your production numbers: Your website says 10,000 m\u00b2 daily capacity on the homepage, but 1,050 sqm in the manufacturing section. For our LinkedIn and Google listings, which number should we go with? We want to make sure we''re using the figure you can back up."}]'::jsonb,
    'Update context.md Section 1.8 with the confirmed capacity. If not yet confirmed, mark as ''TO CONFIRM'' and do not include any production volume in drafted content.',
    '[{"label": "Delivery Plan (Page 4 & 7)", "url": "#"}, {"label": "Pre-Requisites Doc (Page 2)", "url": "#"}]'::jsonb,
    '[{"id": "c-02-1", "text": "Discussed capacity discrepancy in kickoff call", "done": false}, {"id": "c-02-2", "text": "Got written confirmation of correct number", "done": false}, {"id": "c-02-3", "text": "Updated context.md with the right figure", "done": false}]'::jsonb
);
INSERT INTO public.project_milestones (
    id, step_num, week, week_index, timeline, deliverable, tag, title, status, short_desc, business_value, client_action, human_rationale, action_guide, copy_templates, claude_instructions, links, checklist
) VALUES (
    'STEP-03',
    3,
    'Days 1-3 (Immediate)',
    0,
    'Target: Days 1-3 (Immediate)',
    'Onboarding & Governance',
    'Governance',
    'Confirm the Live Website & Fix Broken Links',
    'not-started',
    'Make sure the final website domain is ready and flag old test links that need removing.',
    'Guarantees inbound prospects land on your secure, final website domain without encountering test links.',
    'No action required — in progress by delivery team',
    'Several links on the current website still point to a developer''s test address (umair.usamawork.com) instead of the real website. If we set up profiles linking to a test site, search engines get confused and our work is wasted.',
    '["Confirm the exact final website address (like https://paneltechintl.com) and check it has a security certificate (https).", "Go through the website menus and footer to find every link pointing to ''umair.usamawork.com''.", "Add these broken links to the fix list we''ll send their web developer in Week 2.", "Confirm when the final website will be live."]'::jsonb,
    '[{"label": "Note for the Developer", "content": "IMPORTANT FIX NEEDED: We found several links on the website still pointing to the old test URL ''umair.usamawork.com''. These need to be changed to the final production website address before we start any search engine work. Please update all links (in menus, buttons, and footer) to the correct domain."}]'::jsonb,
    'Make sure all profile URLs generated by Claude point to the confirmed live domain only.',
    '[{"label": "Delivery Plan (Page 4)", "url": "#"}]'::jsonb,
    '[{"id": "c-03-1", "text": "Confirmed live website URL with client", "done": false}, {"id": "c-03-2", "text": "Listed all broken test-domain links", "done": false}, {"id": "c-03-3", "text": "Added fixes to developer task list", "done": false}]'::jsonb
);
INSERT INTO public.project_milestones (
    id, step_num, week, week_index, timeline, deliverable, tag, title, status, short_desc, business_value, client_action, human_rationale, action_guide, copy_templates, claude_instructions, links, checklist
) VALUES (
    'STEP-04',
    4,
    'Days 1-3 (Immediate)',
    0,
    'Target: Days 1-3 (Immediate)',
    'WhatsApp Business',
    'WhatsApp',
    'Decide the WhatsApp Phone Number',
    'not-started',
    'Choose whether to move the existing number to WhatsApp Business or get a new dedicated line.',
    'Establishes a dedicated, secure business communication channel while protecting personal chat histories.',
    'Decide on WhatsApp line (New SIM vs. Migrate existing)',
    'If someone''s personal WhatsApp number is converted to a Business account, all their old personal chats are permanently deleted. The client needs to understand this before we proceed, so there are no surprises.',
    '["Explain clearly to the client what happens when a personal number moves to WhatsApp Business (old chats are lost forever).", "Recommend getting a fresh, dedicated Omani SIM card (+968) just for business WhatsApp.", "Make sure whichever number they choose can receive text messages (for verification codes).", "Record the chosen number in our project files."]'::jsonb,
    '[{"label": "Message to Send the Client", "content": "Important note about WhatsApp Business setup:\n\nIf we convert a personal WhatsApp number into a Business account, all past personal chat messages on that phone will be permanently deleted.\n\nTo avoid any data loss, we recommend getting a new dedicated Omani SIM card (+968) that''s used only for Panel Tech business inquiries.\n\nPlease let us know which option you''d prefer and we''ll get started!"}]'::jsonb,
    'Record chosen phone number in context.md Section 6.6 formatted as +968 XXXX XXXX.',
    '[{"label": "Delivery Plan (Page 4 & 7)", "url": "#"}]'::jsonb,
    '[{"id": "c-04-1", "text": "Explained the migration risk to client", "done": false}, {"id": "c-04-2", "text": "Client confirmed: New SIM or Migrate existing", "done": false}, {"id": "c-04-3", "text": "Tested that the chosen number receives SMS", "done": false}]'::jsonb
);
INSERT INTO public.project_milestones (
    id, step_num, week, week_index, timeline, deliverable, tag, title, status, short_desc, business_value, client_action, human_rationale, action_guide, copy_templates, claude_instructions, links, checklist
) VALUES (
    'STEP-05',
    5,
    'Days 1-3 (Immediate)',
    0,
    'Target: Days 1-3 (Immediate)',
    'Google Business Profile',
    'Google',
    'Get Manager Access to Google Business Profile',
    'not-started',
    'Find who owns the existing Google listing and get ourselves added as a Manager.',
    'Gives our team management access to improve your Google Search presence without sharing confidential passwords.',
    'Accept/send Manager invitation in Google Business Profile',
    'Panel Tech already has a Google listing with good reviews and photos. We must never create a duplicate. We just need Manager access so we can make improvements without disturbing what''s already working.',
    '["Search for the existing Panel Tech Barka listing on Google Maps.", "Find out which Google account (staff member or old agency) currently owns it.", "Send the client step-by-step instructions to add it@tadbeertt.com as a ''Manager''.", "Accept the invitation and verify we can see the backend."]'::jsonb,
    '[{"label": "Step-by-Step Instructions for the Client", "content": "To give us access to your Google Business Profile (no passwords needed):\n\n1. Go to business.google.com and sign in with the Google account that owns your listing.\n2. Select ''Panel Tech International LLC''.\n3. Click the three dots (top right) \u2192 ''Business Profile settings'' \u2192 ''People and access''.\n4. Click ''Add'' and type: it@tadbeertt.com\n5. Set the role to ''Manager'' and save.\n\nThat''s it! We''ll accept from our end."}]'::jsonb,
    'Note the Google Business Profile status and current rating in context.md Section 6.',
    '[{"label": "Google Business Manager", "url": "https://business.google.com"}]'::jsonb,
    '[{"id": "c-05-1", "text": "Found the existing Google listing for Barka", "done": false}, {"id": "c-05-2", "text": "Sent access instructions to client", "done": false}, {"id": "c-05-3", "text": "Accepted Manager invite on it@tadbeertt.com", "done": false}]'::jsonb
);
INSERT INTO public.project_milestones (
    id, step_num, week, week_index, timeline, deliverable, tag, title, status, short_desc, business_value, client_action, human_rationale, action_guide, copy_templates, claude_instructions, links, checklist
) VALUES (
    'STEP-06',
    6,
    'Week 1',
    1,
    'Target: Week 1',
    'Onboarding & Governance',
    'Governance',
    'Run the Kickoff Call & Set Up Access',
    'not-started',
    'Hold the opening meeting, walk through the plan, and get platform access set up live on screen.',
    'Aligns project objectives, delivery timelines, and sets up all channel connections in a single session.',
    'Attend 45-min kickoff and 20-min access setup session',
    'A live kickoff call prevents weeks of back-and-forth emails. Walking through platform access on a shared screen means everything gets connected in one session without anyone sharing passwords.',
    '["Run the 45-minute kickoff meeting covering: introductions, the 5 things we''re delivering, what''s not included, the 4-week timeline, and what we need from them.", "Agree on the content workflow: client sends raw material by the 25th of each month, and if they don''t respond to our calendar within 3 days, it counts as approved.", "Do a 20-minute screen-share to walk them through granting access to LinkedIn, Google, and Meta.", "Send meeting notes and a list of what''s done vs. what''s still pending within 24 hours."]'::jsonb,
    '[{"label": "Meeting Summary Template", "content": "Subject: Panel Tech Digital Setup \u2014 Kickoff Summary\n\nHi Panel Tech Team,\n\nThanks for a great kickoff! Here''s what we agreed:\n\n1. Main Contact: [Name] | Backup: [Name]\n2. Content Rule: You send us raw material by the 25th each month. If we don''t hear back on the calendar within 3 days, we go ahead.\n3. Access Status: LinkedIn [Done/Pending], Google [Done/Pending], Meta [Done/Pending]\n4. Still Needed: CR scan, official name confirmation, video verification contact at Barka.\n\nFull notes attached."}]'::jsonb,
    'Save all kickoff decisions and contact details into context.md Section 7.',
    '[{"label": "Delivery Plan (Page 3-4)", "url": "#"}]'::jsonb,
    '[{"id": "c-06-1", "text": "Completed 45-minute kickoff call", "done": false}, {"id": "c-06-2", "text": "Did the 20-minute live access screen-share", "done": false}, {"id": "c-06-3", "text": "Sent meeting notes within 24 hours", "done": false}]'::jsonb
);
INSERT INTO public.project_milestones (
    id, step_num, week, week_index, timeline, deliverable, tag, title, status, short_desc, business_value, client_action, human_rationale, action_guide, copy_templates, claude_instructions, links, checklist
) VALUES (
    'STEP-07',
    7,
    'Week 1',
    1,
    'Target: Week 1',
    'WhatsApp Business',
    'WhatsApp',
    'Submit Meta/WhatsApp Business Verification',
    'not-started',
    'Upload the company documents to Meta so they can verify the business. This unlocks the chatbot later.',
    'Unlocks official Meta Business approval, enabling automated messaging and chatbot integrations on WhatsApp.',
    'No action required — in progress by delivery team',
    'Meta takes 5 to 10 working days to verify a business. If we wait until Week 2 to submit, the WhatsApp chatbot won''t be ready by Week 4. That''s why we submit in Week 1 — no delays.',
    '["Log in to Meta Business Suite with our admin account.", "Go to Business Settings \u2192 Security Center \u2192 Business Verification.", "Upload the Commercial Registration (name must match exactly).", "Upload a utility bill or bank statement showing the Barka address and phone number.", "Submit and save the confirmation ticket number."]'::jsonb,
    '[{"label": "Documents Needed (Send to Client)", "content": "For Meta/WhatsApp Business Verification, we need:\n\n1. Official Oman Commercial Registration (CR) showing the exact legal company name.\n2. A recent utility bill (electricity/water) or bank statement showing the company name and Barka address.\n3. Your website must be live and show matching company contact details.\n\nPlease send these as clear PDFs or photos."}]'::jsonb,
    'Log the Meta submission date and ticket number in context.md Section 6.1.',
    '[{"label": "Meta Business Security Center", "url": "https://business.facebook.com/settings/security"}]'::jsonb,
    '[{"id": "c-07-1", "text": "Checked that CR name matches Meta settings", "done": false}, {"id": "c-07-2", "text": "Uploaded documents to Meta Security Center", "done": false}, {"id": "c-07-3", "text": "Saved submission date and ticket number", "done": false}]'::jsonb
);
INSERT INTO public.project_milestones (
    id, step_num, week, week_index, timeline, deliverable, tag, title, status, short_desc, business_value, client_action, human_rationale, action_guide, copy_templates, claude_instructions, links, checklist
) VALUES (
    'STEP-08',
    8,
    'Week 1',
    1,
    'Target: Week 1',
    'LinkedIn Management',
    'LinkedIn',
    'Get LinkedIn Admin Access & Review Profiles',
    'not-started',
    'Get admin access to the Company Page and decide how we''ll handle the leader''s personal profile.',
    'Establishes administrative access to optimize the Company Page and align executive thought leadership.',
    'Grant LinkedIn Company Page admin access',
    'LinkedIn doesn''t allow sharing passwords — accounts accessed from multiple locations get flagged and restricted. We use official admin roles for the Company Page and agree on a simple approval routine for the leader''s personal posts.',
    '["Ask for Super Admin or Content Admin role on the Panel Tech LinkedIn Company Page for it@tadbeertt.com.", "Find out who the designated leader is (e.g., Managing Director or GM).", "Review their current profile: headline, summary, connections, and overall completeness.", "Agree on the posting approach: We prepare the content and media; the leader either posts it directly or reviews and approves it first."]'::jsonb,
    '[{"label": "Instructions to Give Admin Access", "content": "To give us admin access to your LinkedIn Company Page:\n\n1. Open your Company Page in admin view on LinkedIn.\n2. Click ''Settings'' (left menu) \u2192 ''Manage admins''.\n3. Click ''Add admin'' and search for our account or enter: it@tadbeertt.com\n4. Set the role to ''Super admin'' or ''Content admin'' and save.\n\nNo passwords are shared \u2014 LinkedIn handles it through roles."}]'::jsonb,
    'Record the designated leader''s name, current headline, and bio in context.md Section 1.4.',
    '[{"label": "LinkedIn Campaign Manager / Page Admin", "url": "https://www.linkedin.com"}]'::jsonb,
    '[{"id": "c-08-1", "text": "Received admin access on Company Page", "done": false}, {"id": "c-08-2", "text": "Reviewed the leader''s personal profile", "done": false}, {"id": "c-08-3", "text": "Agreed on posting and approval workflow", "done": false}]'::jsonb
);
INSERT INTO public.project_milestones (
    id, step_num, week, week_index, timeline, deliverable, tag, title, status, short_desc, business_value, client_action, human_rationale, action_guide, copy_templates, claude_instructions, links, checklist
) VALUES (
    'STEP-09',
    9,
    'Week 1',
    1,
    'Target: Week 1',
    'Search & AI Visibility',
    'Search & AI',
    'Get Search Console & Analytics Access',
    'not-started',
    'Get permission to see how the website performs in Google Search so we can track improvements.',
    'Enables performance tracking so we can monitor how many engineers and contractors find Panel Tech on Google.',
    'Grant Search Console / Analytics permissions',
    'Without Search Console access, we can''t see which searches bring people to the website, what pages have errors, or how many clicks they''re getting. We need this before we can write the developer''s fix list.',
    '["Ask the client to add it@tadbeertt.com as a ''Full User'' or ''Owner'' on Google Search Console.", "Check if Google Analytics 4 (GA4) is set up and get access to that too.", "If Search Console doesn''t exist yet, send the developer a DNS verification code or HTML tag to set it up.", "Note down the current baseline numbers: how many pages are indexed, top search queries, and click counts."]'::jsonb,
    '[{"label": "Instructions for the Client", "content": "To give us access to Google Search Console:\n\n1. Go to search.google.com/search-console\n2. Click Settings \u2192 Users and permissions\n3. Click ''Add user'' and enter: it@tadbeertt.com\n4. Set Permission to ''Full'' and click Add.\n\nThis lets us see how your website appears in Google Search results."}]'::jsonb,
    'Store the Search Console property URL and starting metrics in context.md.',
    '[{"label": "Google Search Console", "url": "https://search.google.com/search-console"}]'::jsonb,
    '[{"id": "c-09-1", "text": "Search Console access granted", "done": false}, {"id": "c-09-2", "text": "Google Analytics access confirmed", "done": false}, {"id": "c-09-3", "text": "Noted down current search performance baseline", "done": false}]'::jsonb
);
INSERT INTO public.project_milestones (
    id, step_num, week, week_index, timeline, deliverable, tag, title, status, short_desc, business_value, client_action, human_rationale, action_guide, copy_templates, claude_instructions, links, checklist
) VALUES (
    'STEP-10',
    10,
    'Week 2',
    2,
    'Target: Week 2',
    'LinkedIn Management',
    'LinkedIn',
    'Write LinkedIn Company & Leader Profile Copy',
    'not-started',
    'Draft the About section, tagline, and leader headline using real company data. Keep it human and authentic.',
    'Presents Panel Tech with professional, authoritative profile copy tailored for Omani contractors and consultants.',
    'Review and approve drafted LinkedIn profile copy',
    'Generic corporate language puts B2B buyers to sleep. We write profile copy that sounds like a real Omani industrial leader — direct, factual, and confident — not like it was generated by a robot.',
    '["Load all verified company info (context.md + brochures) into Claude.", "Draft: Company Tagline (120 characters), About Section (2,000 characters), Leader Headline (220 characters) and Leader Summary.", "Review internally (Ismail / Aravind) to check tone and add industry-specific touches.", "Send the drafts to Panel Tech leadership for review and written approval."]'::jsonb,
    '[{"label": "Prompt to Use with Claude", "content": "Using the company facts in context.md, write:\n1. A 120-character LinkedIn Company Tagline.\n2. A 2,000-character LinkedIn Company ''About'' section.\n3. A headline and summary for the General Manager.\n\nIMPORTANT RULES:\n- Write at an 8th-grade reading level. Simple, direct sentences.\n- No em-dashes (\u2014). No fancy punctuation.\n- Never use words like: delve, testament, beacon, synergy, elevate, cutting-edge, paramount, robust.\n- Write like a straightforward factory owner in Oman who''s proud of what they build.\n- Focus on: Barka factory since 2009, ISO + Civil Defence certifications, and 3-5 day delivery."}]'::jsonb,
    'Apply the anti-jargon prompt rules. Save approved copy into content.md.',
    '[{"label": "Project Plan (Page 1-2)", "url": "#"}]'::jsonb,
    '[{"id": "c-10-1", "text": "Generated draft using Claude with simple-language rules", "done": false}, {"id": "c-10-2", "text": "Internal review done (Ismail / Aravind)", "done": false}, {"id": "c-10-3", "text": "Sent draft to client for review and sign-off", "done": false}]'::jsonb
);
INSERT INTO public.project_milestones (
    id, step_num, week, week_index, timeline, deliverable, tag, title, status, short_desc, business_value, client_action, human_rationale, action_guide, copy_templates, claude_instructions, links, checklist
) VALUES (
    'STEP-11',
    11,
    'Week 2',
    2,
    'Target: Week 2',
    'Search & AI Visibility',
    'Search & AI',
    'Send the Website Fix List to the Developer',
    'not-started',
    'Give the web developer a clear, numbered list of what to fix so the site shows up better in Google and AI search.',
    'Guides your web developer to implement technical search fixes, structured data, and clean product descriptions.',
    'No action required — in progress by delivery team',
    'Search engines and AI tools like ChatGPT read website code to find answers. If the code is messy, links are broken, or product descriptions are duplicated, these tools skip over the website entirely.',
    '["Write a clear, numbered developer fix document.", "Include: remove all ''umair.usamawork.com'' staging links, add proper page titles and descriptions, fix the three different spellings of the company name.", "Provide unique product descriptions for 10 product pages (most currently use the same one-liner).", "Add structured data code (Schema markup) so Google understands what each page is about.", "Convert product specs trapped in images/PDFs into actual text on the page."]'::jsonb,
    '[{"label": "Cover Message for the Developer", "content": "Hi Developer Team,\n\nAttached is our ''Website Fix List for Search Engines''. Please focus on these 5 things:\n\n1. Replace all old test links (umair.usamawork.com) with the live website address.\n2. Add the structured data code we''ve provided (helps Google understand each page).\n3. Replace the repeated one-line product descriptions with the unique ones we''ve written.\n4. Convert product tables that are currently images into real HTML tables.\n5. Make sure the company name is spelled the same way in every page title.\n\nHappy to jump on a quick call if anything''s unclear!"}]'::jsonb,
    'Reference the separate Website SEO and AI Visibility Plan document.',
    '[{"label": "Website SEO Plan Spec", "url": "https://claude.ai/artifact/9AGwbvzDtLc62WM6UJa2oS"}]'::jsonb,
    '[{"id": "c-11-1", "text": "Wrote the developer fix list and schema code", "done": false}, {"id": "c-11-2", "text": "Sent it to the developer and client", "done": false}, {"id": "c-11-3", "text": "Scheduled a check-in to review their test site", "done": false}]'::jsonb
);
INSERT INTO public.project_milestones (
    id, step_num, week, week_index, timeline, deliverable, tag, title, status, short_desc, business_value, client_action, human_rationale, action_guide, copy_templates, claude_instructions, links, checklist
) VALUES (
    'STEP-12',
    12,
    'Week 2',
    2,
    'Target: Week 2',
    'Google Business Profile',
    'Google',
    'Improve Google Profile & Prepare for Verification',
    'not-started',
    'Add business categories, hours, and descriptions. Brief the Barka team on how to do the video verification.',
    'Enriches your Google Profile with bilingual descriptions, opening hours, and verified Barka facility details.',
    'No action required — in progress by delivery team',
    'Google may ask Panel Tech to record a live video walkthrough of the factory to prove the business is real. Someone at the Barka site needs to know what to show and how to do it, so we''re not scrambling on the day.',
    '["Update the business categories to: ''Sandwich panel manufacturer'', ''Insulation contractor'', ''Steel distributor''.", "Add a bilingual (English + Arabic) company description focused on the Barka manufacturing facility.", "Set opening hours: Sunday to Thursday 08:00\u201317:00 (closed Friday & Saturday).", "Brief someone at the Barka factory on how to do the Google video verification: show the signage outside, walk through reception, show the production floor and equipment."]'::jsonb,
    '[{"label": "Video Verification Guide for the Barka Team", "content": "If Google asks for video verification, here''s what to do:\n\n1. Record on your phone in ONE continuous take (no editing).\n2. Start outside: Show the building and the ''Panel Tech International LLC'' sign.\n3. Walk inside: Show the reception area, any business license/CR on the wall.\n4. Go to production: Show the panel manufacturing line, steel coils, finished panels.\n5. Show you have access to staff-only areas (like unlocking an office door).\n\nKeep the camera steady and the video under 5 minutes."}]'::jsonb,
    'Draft a bilingual Google Business description in content.md Section 6.11.',
    '[{"label": "Google Business Manager", "url": "https://business.google.com"}]'::jsonb,
    '[{"id": "c-12-1", "text": "Updated business categories and hours", "done": false}, {"id": "c-12-2", "text": "Added bilingual business description", "done": false}, {"id": "c-12-3", "text": "Briefed Barka factory contact on video verification", "done": false}]'::jsonb
);
INSERT INTO public.project_milestones (
    id, step_num, week, week_index, timeline, deliverable, tag, title, status, short_desc, business_value, client_action, human_rationale, action_guide, copy_templates, claude_instructions, links, checklist
) VALUES (
    'STEP-13',
    13,
    'Week 2',
    2,
    'Target: Week 2',
    'WhatsApp Business',
    'WhatsApp',
    'Set Up WhatsApp Business Profile & Product Catalog',
    'not-started',
    'Build a professional WhatsApp profile and upload the main products so buyers can browse them in the chat.',
    'Allows prospective buyers and contractors to browse sandwich panel specs directly within WhatsApp.',
    'No action required — in progress by delivery team',
    'Contractors in Oman regularly request quotes and specs over WhatsApp. Having a structured product catalog inside the chat lets them browse panels, thicknesses, and ratings without us needing to send files manually every time.',
    '["Set up the profile: official logo as the photo, display name, factory address on the map, email, and website link.", "Upload the main product lines into WhatsApp''s catalog: PIR Sandwich Panels, Cold Room Panels, Cold Store Doors, Corrugated Sheets, Z & C Purlins.", "Add photos, standard thicknesses (40mm\u2013150mm), and key certifications to each product.", "Write and activate the default greeting message and the after-hours auto-reply."]'::jsonb,
    '[{"label": "WhatsApp Greeting Message", "content": "Thank you for reaching out to Panel Tech International LLC \u2014 Barka''s manufacturer of insulated sandwich panels and cold store solutions.\n\nPlease reply with:\n1. Product Specs & Catalog\n2. Request a Quotation\n3. Cold Room & Door Inquiries\n4. Talk to a Sales Engineer"}]'::jsonb,
    'Format catalog titles and descriptions in context.md Section 1.7.',
    '[{"label": "WhatsApp Business Manager", "url": "https://business.whatsapp.com"}]'::jsonb,
    '[{"id": "c-13-1", "text": "Set up WhatsApp Business profile fields", "done": false}, {"id": "c-13-2", "text": "Uploaded 5 main product catalog items", "done": false}, {"id": "c-13-3", "text": "Greeting and away messages are live", "done": false}]'::jsonb
);
INSERT INTO public.project_milestones (
    id, step_num, week, week_index, timeline, deliverable, tag, title, status, short_desc, business_value, client_action, human_rationale, action_guide, copy_templates, claude_instructions, links, checklist
) VALUES (
    'STEP-14',
    14,
    'Week 3',
    3,
    'Target: Week 3',
    'LinkedIn Management',
    'LinkedIn',
    'Get Month 1 Content Calendar Approved & Build ICP Target List',
    'not-started',
    'Send the first month''s posting plan for sign-off and curate a list of 150-200 ICP prospects for the client to contact.',
    'Secures approval on upcoming content and equips your team with 150-200 high-value B2B decision-maker contacts.',
    'Review Month 1 posting calendar (3-day review window)',
    'Content needs to balance two goals: bringing in leads and building the brand. Providing the client with a qualified 150-200 ICP list gives their sales team the exact people to contact on LinkedIn (contractors, MEP consultants, procurement heads) without wasting time.',
    '["Present the Month 1 content calendar showing posts for both Company and Leader profiles.", "Remind the client: if they don''t respond within 3 days, the calendar is considered approved.", "Use LinkedIn Search to identify 150-200 Omani ICP prospects: procurement managers, project directors, MEP consultants, and contractors.", "Organize the ICP list into a clean sheet (Name, Title, Company, LinkedIn URL) with suggested connection notes for the client to use.", "Advise the client''s team on safe outreach pacing (10-15 requests per day from their own account)."]'::jsonb,
    '[{"label": "Calendar Approval Request", "content": "Hi Panel Tech Team,\n\nAttached is your Month 1 LinkedIn Content Calendar with 12 scheduled posts across the Company Page and the leader''s personal profile.\n\nPlease review and let us know if you''d like any changes within the next 3 business days. As we agreed in the kickoff, if we don''t hear back after 3 days, we''ll go ahead and schedule everything.\n\nLooking forward to getting started!"}]'::jsonb,
    'Make sure the calendar follows the 4 content pillars documented in context.md.',
    '[{"label": "Pre-Requisites Doc (Section 8)", "url": "#"}]'::jsonb,
    '[{"id": "c-14-1", "text": "Sent Month 1 calendar to client", "done": false}, {"id": "c-14-2", "text": "Got sign-off (or 3-day silent approval passed)", "done": false}, {"id": "c-14-3", "text": "Curated list of 150-200 ICP prospects for client", "done": false}]'::jsonb
);
INSERT INTO public.project_milestones (
    id, step_num, week, week_index, timeline, deliverable, tag, title, status, short_desc, business_value, client_action, human_rationale, action_guide, copy_templates, claude_instructions, links, checklist
) VALUES (
    'STEP-15',
    15,
    'Week 3',
    3,
    'Target: Week 3',
    'WhatsApp Business',
    'WhatsApp',
    'Build & Test the WhatsApp Chatbot',
    'not-started',
    'Write the automated reply flows, test them ourselves, and connect leads to the client''s spreadsheet or CRM.',
    'Pre-qualifies inbound customer inquiries 24/7 and routes technical quotation requests to your sales desk.',
    'No action required — in progress by delivery team',
    'The chatbot needs to quickly figure out what a buyer wants — a quote, technical specs, or a factory visit — and either answer automatically or pass it to a real person on the sales team.',
    '["Write the chatbot conversation flows based on the most common questions the sales team gets.", "Set up paths for: Quotation Request, Technical Specs, Factory Visit Booking, General Sales.", "Connect the chatbot output to Panel Tech''s Google Sheet or CRM so every lead is captured automatically.", "Test everything ourselves using dummy phone numbers before going live."]'::jsonb,
    '[{"label": "Quotation Flow Script", "content": "Bot: To help our sales team prepare your quote within 3 working days, please share:\n1. What type of panel? (PIR / Cold Room PU)\n2. Thickness needed? (50/75/100/150mm)\n3. Approximate area in square meters?\n4. Project location in Oman?\n\n[User replies]\n\nBot: Thank you! Your inquiry has been sent to our Barka sales desk. Someone will get back to you shortly."}]'::jsonb,
    'Use the common sales questions from context.md Section 1.12 to build chatbot replies.',
    '[{"label": "Meta Business Manager", "url": "https://business.facebook.com"}]'::jsonb,
    '[{"id": "c-15-1", "text": "Wrote chatbot conversation flows", "done": false}, {"id": "c-15-2", "text": "Connected lead capture to spreadsheet/CRM", "done": false}, {"id": "c-15-3", "text": "Tested everything with dummy numbers", "done": false}]'::jsonb
);
INSERT INTO public.project_milestones (
    id, step_num, week, week_index, timeline, deliverable, tag, title, status, short_desc, business_value, client_action, human_rationale, action_guide, copy_templates, claude_instructions, links, checklist
) VALUES (
    'STEP-16',
    16,
    'Week 3',
    3,
    'Target: Week 3',
    'Google Business Profile',
    'Google',
    'Finish Google Verification & Add Q&A',
    'not-started',
    'Confirm the Google profile is verified, upload factory photos, and add common buyer questions and answers.',
    'Displays high-resolution factory imagery and answers common contractor questions before they call.',
    'No action required — in progress by delivery team',
    'A Q&A section on Google answers buyer questions before they even call, and it also helps Google understand what Panel Tech does — which improves search rankings for local queries.',
    '["Check that Google has officially approved the profile (green verified badge).", "Upload 10 high-quality photos: factory exterior, Barka production lines, finished projects, products.", "Write and publish 5 common buyer Q&As (e.g., ''What''s your lead time?'', ''Do you have Civil Defence certification?'').", "Set up a simple process for asking happy customers to leave reviews."]'::jsonb,
    '[{"label": "Example Q&A Entries to Publish", "content": "Q: What is Panel Tech''s standard delivery time?\nA: We deliver within 3 to 5 working days from approved shop drawings, backed by ready stock at our Barka factory.\n\nQ: Are your panels certified by Oman Civil Defence?\nA: Yes. Our PIR panels are Civil Defence approved by the Royal Oman Police and independently tested by Thomas Bell-Wright International."}]'::jsonb,
    'Pull certified answers from context.md Section 1.9 for Q&A content.',
    '[{"label": "Google Business Profile Manager", "url": "https://business.google.com"}]'::jsonb,
    '[{"id": "c-16-1", "text": "Google profile shows the green verified badge", "done": false}, {"id": "c-16-2", "text": "Uploaded 10 factory and product photos", "done": false}, {"id": "c-16-3", "text": "Published 5 buyer Q&A entries", "done": false}]'::jsonb
);
INSERT INTO public.project_milestones (
    id, step_num, week, week_index, timeline, deliverable, tag, title, status, short_desc, business_value, client_action, human_rationale, action_guide, copy_templates, claude_instructions, links, checklist
) VALUES (
    'STEP-17',
    17,
    'Week 3',
    3,
    'Target: Week 3',
    'Search & AI Visibility',
    'Search & AI',
    'Check Developer Fixes & Submit Directory Listings',
    'not-started',
    'Review what the developer has fixed on the website and list the company in Oman business directories.',
    'Strengthens local search visibility across Oman industrial directories with 100% consistent business details.',
    'No action required — in progress by delivery team',
    'When the company name, phone, and address match exactly across multiple websites and directories, Google trusts the business more and shows it higher in local search results.',
    '["Review the developer''s test site: check that staging URLs are gone, unique product descriptions are in place, and the schema code is working.", "Submit the company listing to Oman Commercial Directory, Yellow Pages Oman, and Kompass Oman.", "Make sure the company name, Barka phone number, and website URL are identical in every single listing."]'::jsonb,
    '[{"label": "Standard Listing Information", "content": "Company: Panel Tech International LLC\nCategory: Sandwich Panels & Insulated Building Systems\nAddress: Industrial Area, Barka, Sultanate of Oman (P.O. Box 391, PC 320)\nPhone: [Business phone number]\nEmail: sales@paneltechintl.com\nWebsite: [Confirmed live domain]\nDescription: Continuous-line manufacturer in Oman since 2009. Supplying PIR roof/wall panels, cold room systems, and steel purlins. ISO 9001 and Civil Defence certified."}]'::jsonb,
    'Cross-check all directory listing details against context.md to ensure consistency.',
    '[{"label": "Google Rich Results Test", "url": "https://search.google.com/test/rich-results"}]'::jsonb,
    '[{"id": "c-17-1", "text": "Reviewed developer''s fixes using Google''s testing tools", "done": false}, {"id": "c-17-2", "text": "Submitted listings to 3 Oman directories", "done": false}, {"id": "c-17-3", "text": "All listings have identical name, phone, and URL", "done": false}]'::jsonb
);
INSERT INTO public.project_milestones (
    id, step_num, week, week_index, timeline, deliverable, tag, title, status, short_desc, business_value, client_action, human_rationale, action_guide, copy_templates, claude_instructions, links, checklist
) VALUES (
    'STEP-18',
    18,
    'Week 4',
    4,
    'Target: Week 4',
    'LinkedIn Management',
    'LinkedIn',
    'Publish LinkedIn Profiles & Hand Over Outreach Material',
    'not-started',
    'Apply approved copy to both profiles, schedule initial posts, and hand over the ICP list for client outreach.',
    'Launches your active LinkedIn presence and provides your sales team with the curated ICP list for direct outreach.',
    'Sales team executes direct outreach using curated ICP list',
    'Publishing polished profiles before the client begins outreach ensures prospects see an authoritative, credible company presence when they receive a connection request from the leadership team.',
    '["Update the Company Page: banner image, tagline, About section, products section, and website link.", "Update the Leader''s Profile: headline, About, featured content, and experience entries.", "Schedule the first week of approved posts on both profiles.", "Hand over the finalized 150-200 ICP prospect list and customized connection templates to the client''s sales team so they can begin their direct outreach."]'::jsonb,
    '[{"label": "Connection Note Template (For Client to Send)", "content": "Hi [Name], I noticed your work on commercial projects across Oman. We run the continuous-line sandwich panel factory in Barka \u2014 ISO and Civil Defence certified PIR panels with 3-5 day delivery. Would be great to connect for any upcoming projects."}]'::jsonb,
    'Record the live profile URLs in context.md.',
    '[{"label": "LinkedIn", "url": "https://www.linkedin.com"}]'::jsonb,
    '[{"id": "c-18-1", "text": "Updated Company Page copy and banners", "done": false}, {"id": "c-18-2", "text": "Updated Leader''s personal profile", "done": false}, {"id": "c-18-3", "text": "Scheduled first batch of posts", "done": false}, {"id": "c-18-4", "text": "Handed over ICP prospect list & templates to client for direct outreach", "done": false}]'::jsonb
);
INSERT INTO public.project_milestones (
    id, step_num, week, week_index, timeline, deliverable, tag, title, status, short_desc, business_value, client_action, human_rationale, action_guide, copy_templates, claude_instructions, links, checklist
) VALUES (
    'STEP-19',
    19,
    'Week 4',
    4,
    'Target: Week 4',
    'WhatsApp Business',
    'WhatsApp',
    'Turn On the WhatsApp Chatbot & Train the Sales Team',
    'not-started',
    'Flip the chatbot live and make sure the sales desk knows how to handle incoming leads.',
    'Automates initial inquiry routing on WhatsApp while keeping your sales engineers in control of quotations.',
    'No action required — in progress by delivery team',
    'Once the bot is live, buyers get instant responses 24/7. But the sales team needs to know how to pick up where the bot leaves off — otherwise leads sit unanswered and we lose the whole point.',
    '["Confirm that Meta has approved the business verification (look for the green badge).", "Switch the automated greeting and routing flows to ''live'' status.", "Run a quick training session with Panel Tech''s sales desk: how to see new leads, how to respond to bot handoffs, and how to tag lead status.", "Confirm that consent and data handling follow Oman''s privacy rules."]'::jsonb,
    '[{"label": "Sales Desk Quick Guide", "content": "How the WhatsApp bot works:\n\n1. When a buyer completes the chatbot flow, you''ll get an alert in [Sheet/Email].\n2. Review what they asked for and respond within 2 hours.\n3. Tag the lead as: In Review / Quote Sent / Closed.\n\nThe bot handles initial questions \u2014 you handle the real conversations and quotes."}]'::jsonb,
    'Note the sales escalation contact in context.md Section 7.6.',
    '[{"label": "WhatsApp Manager", "url": "https://business.whatsapp.com"}]'::jsonb,
    '[{"id": "c-19-1", "text": "Meta Business verification approved", "done": false}, {"id": "c-19-2", "text": "Chatbot switched to live", "done": false}, {"id": "c-19-3", "text": "Sales team trained on handling leads", "done": false}]'::jsonb
);
INSERT INTO public.project_milestones (
    id, step_num, week, week_index, timeline, deliverable, tag, title, status, short_desc, business_value, client_action, human_rationale, action_guide, copy_templates, claude_instructions, links, checklist
) VALUES (
    'STEP-20',
    20,
    'Week 4',
    4,
    'Target: Week 4',
    'Search & AI Visibility',
    'Search & AI',
    'Run the AI Search Baseline Test',
    'not-started',
    'Ask ChatGPT, Perplexity, and Google 15 buyer questions to see if Panel Tech shows up. Record what we find.',
    'Measures your starting visibility across ChatGPT, Perplexity, and Google Search to track long-term gains.',
    'No action required — in progress by delivery team',
    'Modern buyers use AI tools to find suppliers. If we test now, we have a starting point to measure improvement over the next 3-6 months. Without a baseline, we can''t prove our work is making a difference.',
    '["Run 15 buyer-style questions across ChatGPT, Perplexity AI, and Google Search.", "Questions like: ''Who manufactures sandwich panels in Oman?'', ''Cold store panel suppliers Barka'', ''Civil Defence certified insulated panels Oman''.", "For each query, note: Does Panel Tech appear? Where? Which competitors show up instead?", "Save all results in the baseline report."]'::jsonb,
    '[{"label": "The 15 Test Questions", "content": "1. Who are the top sandwich panel manufacturers in Oman?\n2. Where to buy PIR cold room panels in Barka?\n3. Insulated roof and wall panel suppliers in Muscat.\n4. Civil Defence certified sandwich panels Oman.\n5. Continuous line sandwich panel factory Oman.\n6. Cold store door manufacturers Oman.\n7. Thomas Bell-Wright certified panels Oman.\n8. Steel Z and C purlin manufacturers Oman.\n9. Corrugated metal roofing sheets Barka.\n10. Fast delivery sandwich panels Oman 3 to 5 days.\n11. Commercial cold storage warehouse panels GCC.\n12. Insulated panel factories established before 2010 Oman.\n13. Polyurethane sandwich panel manufacturer Barka.\n14. Panel Tech International LLC products and certifications.\n15. Best insulated panel suppliers for industrial construction Oman."}]'::jsonb,
    'Save the baseline results matrix in content.md Section 6.',
    '[{"label": "Perplexity AI", "url": "https://www.perplexity.ai"}, {"label": "ChatGPT", "url": "https://chatgpt.com"}]'::jsonb,
    '[{"id": "c-20-1", "text": "Ran 15 queries on ChatGPT", "done": false}, {"id": "c-20-2", "text": "Ran 15 queries on Perplexity AI", "done": false}, {"id": "c-20-3", "text": "Ran 15 queries on Google Search", "done": false}, {"id": "c-20-4", "text": "Compiled the results into the baseline report", "done": false}]'::jsonb
);
INSERT INTO public.project_milestones (
    id, step_num, week, week_index, timeline, deliverable, tag, title, status, short_desc, business_value, client_action, human_rationale, action_guide, copy_templates, claude_instructions, links, checklist
) VALUES (
    'STEP-21',
    21,
    'Week 4',
    4,
    'Target: Week 4',
    'Onboarding & Governance',
    'Governance',
    'Deliver the Baseline Report & Send the Final Invoice',
    'not-started',
    'Compile everything into one report, present it to the client, send the final 20% invoice, and move to monthly work.',
    'Delivers a comprehensive baseline performance report across LinkedIn, Google Search, and WhatsApp.',
    'Review final baseline report and complete setup sign-off',
    'A clean, thorough baseline report shows the client exactly where they started and establishes our authority. It also triggers the final setup payment (95 OMR) — which is tied to us delivering the work, not waiting for Google or Meta to approve things.',
    '["Compile the Month 1 Baseline Report: LinkedIn followers/views, Google profile views/calls, Search Console clicks, WhatsApp conversations, and AI search test results.", "Present the report in a 30-minute call with Panel Tech leadership.", "Send the final 20% setup invoice (95 OMR) \u2014 remember, payment is for our completed work, not for platform approvals.", "Transition into the monthly 620 OMR retainer routine."]'::jsonb,
    '[{"label": "Invoice Cover Message", "content": "Hi Panel Tech Team,\n\nWe''re pleased to deliver the complete Digital Presence Setup & Baseline Report. All 5 core deliverables have been built and deployed.\n\nAttached is the final 20% setup invoice (95 OMR).\n\nStarting next week, we move into monthly management and reporting under the retainer. Looking forward to growing your digital presence together!"}]'::jsonb,
    'Archive all setup records. Create a clean template from this project for future industrial clients.',
    '[{"label": "Delivery Plan (Page 5 & 7)", "url": "#"}]'::jsonb,
    '[{"id": "c-21-1", "text": "Compiled the complete Baseline Report", "done": false}, {"id": "c-21-2", "text": "Presented report to client (30-min call)", "done": false}, {"id": "c-21-3", "text": "Sent the final 20% invoice (95 OMR)", "done": false}, {"id": "c-21-4", "text": "Monthly retainer (620 OMR/mo) activated", "done": false}]'::jsonb
);

-- 8. Seed Internal Project Guardrails & Risks
INSERT INTO public.project_guardrails (id, sort_order, title, context, operating_procedure, status_label, severity) VALUES
    ('GR-01', 1, 'Rockwool Product Mention', 'Client explicitly instructed not to mention Rockwool on the new website, though it appeared in earlier materials.', 'Clarify with client during kickoff. Exclude from all public search and LinkedIn copy until written approval.', 'Strict Hold', 'warning'),
    ('GR-02', 2, 'Factory Capacity Verification', 'Website shows 10,000 m²/day on homepage versus 1,050 m²/day in manufacturing section.', 'Confirm legally provable continuous line capacity. Lock figure in context.md Section 1.8 before publishing.', 'Critical Blocker', 'critical'),
    ('GR-03', 3, 'Staging Links in Navigation', 'Several website links point to temporary developer address (umair.usamawork.com) instead of live domain.', 'Top priority item on developer fix list. Never link any external profile or campaign to staging URL.', 'Critical Blocker', 'critical'),
    ('GR-04', 4, 'Meta Verification Lead Time', 'WhatsApp chatbot routing requires Meta Business verification approval (takes 5 to 10 business days).', 'Submit Commercial Registration and business verification in Week 1. Do not defer to Week 2.', 'In Progress', 'warning'),
    ('GR-05', 5, 'Google Business Profile Stability', 'Modifying the business phone, address, or primary category can trigger Google automated re-verification.', 'Make incremental additions only (categories, services, Q&A). Do not modify core identifiers unless verified incorrect.', 'Protected', 'safe'),
    ('GR-06', 6, 'Data Privacy & Consent (Oman PDPL)', 'WhatsApp chatbot captures prospect contact and project information into internal spreadsheets/CRM.', 'Ensure explicit opt-in messaging consent in compliance with Oman Personal Data Protection Law.', 'Compliant', 'safe');

-- 9. Seed Internal Project Commercials Metadata
INSERT INTO public.project_meta (key, value) VALUES (
    'commercials',
    '{"badge": "80% Invoiced", "summary": "Commercials: 475 OMR Setup (380 OMR paid, 95 OMR on delivery). Monthly retainer: 620 OMR."}'::jsonb
);

-- 10. Agency Operator Enrollment
-- Create operation@tadbeertt.com in Supabase Dashboard -> Authentication -> Users first (or re-run this block after creating the user).
-- IMPORTANT: Also disable public signups in Supabase Auth -> Providers -> Email ("Allow new users to sign up" = OFF).
INSERT INTO public.agency_members (user_id, email, role)
SELECT id, email, 'admin'
FROM auth.users
WHERE lower(email) = 'operation@tadbeertt.com'
ON CONFLICT (user_id) DO NOTHING;