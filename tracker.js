(function () {
  "use strict";

  const S = window.PanelTechShared;
  const OPS_STORAGE_KEY = "panel_tech_ops_cache_v1";
  const CLIENT_STATUS_CACHE_KEY = "panel_tech_client_cache_v1";
  const MAX_IMPORT_BYTES = 512 * 1024;

  const DEFAULT_STEPS = [
  {
    "id": "STEP-01",
    "week": "Days 1-3 (Immediate)",
    "weekIndex": 0,
    "deliverable": "Onboarding & Governance",
    "tag": "Governance",
    "title": "Get the Official Company Name & Registration",
    "shortDesc": "Collect the Commercial Registration and lock in the correct company name everywhere.",
    "status": "not-started",
    "humanRationale": "The website spells the company name three different ways: Panel Tech, Paneltech, and PTI. Google and Meta will reject our applications if the name doesn't match the official registration papers exactly. We need one correct name and we need it first.",
    "actionGuide": [
      "Ask Panel Tech for a clear scan of their Commercial Registration (CR).",
      "Confirm the exact official name in English and Arabic as it appears on the CR.",
      "Write down the CR number, registration date, and listed activities in context.md.",
      "Use this exact name on LinkedIn, Google, WhatsApp, and the website — no variations."
    ],
    "copyTemplates": [
      {
        "label": "Message to Send the Client",
        "content": "Hi Panel Tech Team,\n\nTo make sure Google and Meta approve our applications without delays, we need a clear copy of your Commercial Registration (CR). Could you please send it as a PDF or photo?\n\nAlso, please confirm the official company name — both in English and Arabic — exactly as it appears on the CR. This helps us keep everything consistent across LinkedIn, Google, and WhatsApp.\n\nThank you!"
      }
    ],
    "claudeInstructions": "Save the confirmed name and CR number into context.md Section 1. Rule: Never use 'Paneltech' as one word or 'PTI' as the main brand name in public content.",
    "links": [
      {
        "label": "Pre-Requisites Doc (Section 6.1)",
        "url": "#"
      },
      {
        "label": "Delivery Plan PDF (Page 4)",
        "url": "#"
      }
    ],
    "checklist": [
      {
        "id": "c-01-1",
        "text": "Received Commercial Registration copy",
        "done": false
      },
      {
        "id": "c-01-2",
        "text": "Confirmed official English name",
        "done": false
      },
      {
        "id": "c-01-3",
        "text": "Confirmed official Arabic name",
        "done": false
      },
      {
        "id": "c-01-4",
        "text": "Saved details into context.md",
        "done": false
      }
    ]
  },
  {
    "id": "STEP-02",
    "week": "Days 1-3 (Immediate)",
    "weekIndex": 0,
    "deliverable": "Onboarding & Governance",
    "tag": "Governance",
    "title": "Clarify the Real Factory Capacity",
    "shortDesc": "The website shows two different production numbers. We need the true, provable figure before publishing anything.",
    "humanRationale": "The homepage says Panel Tech produces 10,000 square meters per day, but another section says 1,050. If we publish a wrong number, it damages credibility with contractors and engineers who check these claims.",
    "actionGuide": [
      "Bring this up as a priority item during the kickoff call.",
      "Ask which number is the verified, provable daily capacity from the Barka factory.",
      "Find out if 10,000 m² is the total installed capacity and 1,050 m² is the sandwich panel line specifically.",
      "Lock the approved number into context.md so all future content uses the right figure."
    ],
    "copyTemplates": [
      {
        "label": "Question to Ask in the Kickoff",
        "content": "Quick question about your production numbers: Your website says 10,000 m² daily capacity on the homepage, but 1,050 sqm in the manufacturing section. For our LinkedIn and Google listings, which number should we go with? We want to make sure we're using the figure you can back up."
      }
    ],
    "claudeInstructions": "Update context.md Section 1.8 with the confirmed capacity. If not yet confirmed, mark as 'TO CONFIRM' and do not include any production volume in drafted content.",
    "links": [
      {
        "label": "Delivery Plan (Page 4 & 7)",
        "url": "#"
      },
      {
        "label": "Pre-Requisites Doc (Page 2)",
        "url": "#"
      }
    ],
    "checklist": [
      {
        "id": "c-02-1",
        "text": "Discussed capacity discrepancy in kickoff call",
        "done": false
      },
      {
        "id": "c-02-2",
        "text": "Got written confirmation of correct number",
        "done": false
      },
      {
        "id": "c-02-3",
        "text": "Updated context.md with the right figure",
        "done": false
      }
    ],
    "status": "not-started"
  },
  {
    "id": "STEP-03",
    "week": "Days 1-3 (Immediate)",
    "weekIndex": 0,
    "deliverable": "Onboarding & Governance",
    "tag": "Governance",
    "title": "Confirm the Live Website & Fix Broken Links",
    "shortDesc": "Make sure the final website domain is ready and flag old test links that need removing.",
    "humanRationale": "Several links on the current website still point to a developer's test address (umair.usamawork.com) instead of the real website. If we set up profiles linking to a test site, search engines get confused and our work is wasted.",
    "actionGuide": [
      "Confirm the exact final website address (like https://paneltechintl.com) and check it has a security certificate (https).",
      "Go through the website menus and footer to find every link pointing to 'umair.usamawork.com'.",
      "Add these broken links to the fix list we'll send their web developer in Week 2.",
      "Confirm when the final website will be live."
    ],
    "copyTemplates": [
      {
        "label": "Note for the Developer",
        "content": "IMPORTANT FIX NEEDED: We found several links on the website still pointing to the old test URL 'umair.usamawork.com'. These need to be changed to the final production website address before we start any search engine work. Please update all links (in menus, buttons, and footer) to the correct domain."
      }
    ],
    "claudeInstructions": "Make sure all profile URLs generated by Claude point to the confirmed live domain only.",
    "links": [
      {
        "label": "Delivery Plan (Page 4)",
        "url": "#"
      }
    ],
    "checklist": [
      {
        "id": "c-03-1",
        "text": "Confirmed live website URL with client",
        "done": false
      },
      {
        "id": "c-03-2",
        "text": "Listed all broken test-domain links",
        "done": false
      },
      {
        "id": "c-03-3",
        "text": "Added fixes to developer task list",
        "done": false
      }
    ],
    "status": "not-started"
  },
  {
    "id": "STEP-04",
    "week": "Days 1-3 (Immediate)",
    "weekIndex": 0,
    "deliverable": "WhatsApp Business",
    "tag": "WhatsApp",
    "title": "Decide the WhatsApp Phone Number",
    "shortDesc": "Choose whether to move the existing number to WhatsApp Business or get a new dedicated line.",
    "humanRationale": "If someone's personal WhatsApp number is converted to a Business account, all their old personal chats are permanently deleted. The client needs to understand this before we proceed, so there are no surprises.",
    "actionGuide": [
      "Explain clearly to the client what happens when a personal number moves to WhatsApp Business (old chats are lost forever).",
      "Recommend getting a fresh, dedicated Omani SIM card (+968) just for business WhatsApp.",
      "Make sure whichever number they choose can receive text messages (for verification codes).",
      "Record the chosen number in our project files."
    ],
    "copyTemplates": [
      {
        "label": "Message to Send the Client",
        "content": "Important note about WhatsApp Business setup:\n\nIf we convert a personal WhatsApp number into a Business account, all past personal chat messages on that phone will be permanently deleted.\n\nTo avoid any data loss, we recommend getting a new dedicated Omani SIM card (+968) that's used only for Panel Tech business inquiries.\n\nPlease let us know which option you'd prefer and we'll get started!"
      }
    ],
    "claudeInstructions": "Record chosen phone number in context.md Section 6.6 formatted as +968 XXXX XXXX.",
    "links": [
      {
        "label": "Delivery Plan (Page 4 & 7)",
        "url": "#"
      }
    ],
    "checklist": [
      {
        "id": "c-04-1",
        "text": "Explained the migration risk to client",
        "done": false
      },
      {
        "id": "c-04-2",
        "text": "Client confirmed: New SIM or Migrate existing",
        "done": false
      },
      {
        "id": "c-04-3",
        "text": "Tested that the chosen number receives SMS",
        "done": false
      }
    ],
    "status": "not-started"
  },
  {
    "id": "STEP-05",
    "week": "Days 1-3 (Immediate)",
    "weekIndex": 0,
    "deliverable": "Google Business Profile",
    "tag": "Google",
    "title": "Get Manager Access to Google Business Profile",
    "shortDesc": "Find who owns the existing Google listing and get ourselves added as a Manager.",
    "humanRationale": "Panel Tech already has a Google listing with good reviews and photos. We must never create a duplicate. We just need Manager access so we can make improvements without disturbing what's already working.",
    "actionGuide": [
      "Search for the existing Panel Tech Barka listing on Google Maps.",
      "Find out which Google account (staff member or old agency) currently owns it.",
      "Send the client step-by-step instructions to add it@tadbeertt.com as a 'Manager'.",
      "Accept the invitation and verify we can see the backend."
    ],
    "copyTemplates": [
      {
        "label": "Step-by-Step Instructions for the Client",
        "content": "To give us access to your Google Business Profile (no passwords needed):\n\n1. Go to business.google.com and sign in with the Google account that owns your listing.\n2. Select 'Panel Tech International LLC'.\n3. Click the three dots (top right) → 'Business Profile settings' → 'People and access'.\n4. Click 'Add' and type: it@tadbeertt.com\n5. Set the role to 'Manager' and save.\n\nThat's it! We'll accept from our end."
      }
    ],
    "claudeInstructions": "Note the Google Business Profile status and current rating in context.md Section 6.",
    "links": [
      {
        "label": "Google Business Manager",
        "url": "https://business.google.com"
      }
    ],
    "checklist": [
      {
        "id": "c-05-1",
        "text": "Found the existing Google listing for Barka",
        "done": false
      },
      {
        "id": "c-05-2",
        "text": "Sent access instructions to client",
        "done": false
      },
      {
        "id": "c-05-3",
        "text": "Accepted Manager invite on it@tadbeertt.com",
        "done": false
      }
    ],
    "status": "not-started"
  },
  {
    "id": "STEP-06",
    "week": "Week 1",
    "weekIndex": 1,
    "deliverable": "Onboarding & Governance",
    "tag": "Governance",
    "title": "Run the Kickoff Call & Set Up Access",
    "shortDesc": "Hold the opening meeting, walk through the plan, and get platform access set up live on screen.",
    "humanRationale": "A live kickoff call prevents weeks of back-and-forth emails. Walking through platform access on a shared screen means everything gets connected in one session without anyone sharing passwords.",
    "actionGuide": [
      "Run the 45-minute kickoff meeting covering: introductions, the 5 things we're delivering, what's not included, the 4-week timeline, and what we need from them.",
      "Agree on the content workflow: client sends raw material by the 25th of each month, and if they don't respond to our calendar within 3 days, it counts as approved.",
      "Do a 20-minute screen-share to walk them through granting access to LinkedIn, Google, and Meta.",
      "Send meeting notes and a list of what's done vs. what's still pending within 24 hours."
    ],
    "copyTemplates": [
      {
        "label": "Meeting Summary Template",
        "content": "Subject: Panel Tech Digital Setup — Kickoff Summary\n\nHi Panel Tech Team,\n\nThanks for a great kickoff! Here's what we agreed:\n\n1. Main Contact: [Name] | Backup: [Name]\n2. Content Rule: You send us raw material by the 25th each month. If we don't hear back on the calendar within 3 days, we go ahead.\n3. Access Status: LinkedIn [Done/Pending], Google [Done/Pending], Meta [Done/Pending]\n4. Still Needed: CR scan, official name confirmation, video verification contact at Barka.\n\nFull notes attached."
      }
    ],
    "claudeInstructions": "Save all kickoff decisions and contact details into context.md Section 7.",
    "links": [
      {
        "label": "Delivery Plan (Page 3-4)",
        "url": "#"
      }
    ],
    "checklist": [
      {
        "id": "c-06-1",
        "text": "Completed 45-minute kickoff call",
        "done": false
      },
      {
        "id": "c-06-2",
        "text": "Did the 20-minute live access screen-share",
        "done": false
      },
      {
        "id": "c-06-3",
        "text": "Sent meeting notes within 24 hours",
        "done": false
      }
    ],
    "status": "not-started"
  },
  {
    "id": "STEP-07",
    "week": "Week 1",
    "weekIndex": 1,
    "deliverable": "WhatsApp Business",
    "tag": "WhatsApp",
    "title": "Submit Meta/WhatsApp Business Verification",
    "shortDesc": "Upload the company documents to Meta so they can verify the business. This unlocks the chatbot later.",
    "humanRationale": "Meta takes 5 to 10 working days to verify a business. If we wait until Week 2 to submit, the WhatsApp chatbot won't be ready by Week 4. That's why we submit in Week 1 — no delays.",
    "actionGuide": [
      "Log in to Meta Business Suite with our admin account.",
      "Go to Business Settings → Security Center → Business Verification.",
      "Upload the Commercial Registration (name must match exactly).",
      "Upload a utility bill or bank statement showing the Barka address and phone number.",
      "Submit and save the confirmation ticket number."
    ],
    "copyTemplates": [
      {
        "label": "Documents Needed (Send to Client)",
        "content": "For Meta/WhatsApp Business Verification, we need:\n\n1. Official Oman Commercial Registration (CR) showing the exact legal company name.\n2. A recent utility bill (electricity/water) or bank statement showing the company name and Barka address.\n3. Your website must be live and show matching company contact details.\n\nPlease send these as clear PDFs or photos."
      }
    ],
    "claudeInstructions": "Log the Meta submission date and ticket number in context.md Section 6.1.",
    "links": [
      {
        "label": "Meta Business Security Center",
        "url": "https://business.facebook.com/settings/security"
      }
    ],
    "checklist": [
      {
        "id": "c-07-1",
        "text": "Checked that CR name matches Meta settings",
        "done": false
      },
      {
        "id": "c-07-2",
        "text": "Uploaded documents to Meta Security Center",
        "done": false
      },
      {
        "id": "c-07-3",
        "text": "Saved submission date and ticket number",
        "done": false
      }
    ],
    "status": "not-started"
  },
  {
    "id": "STEP-08",
    "week": "Week 1",
    "weekIndex": 1,
    "deliverable": "LinkedIn Management",
    "tag": "LinkedIn",
    "title": "Get LinkedIn Admin Access & Review Profiles",
    "shortDesc": "Get admin access to the Company Page and decide how we'll handle the leader's personal profile.",
    "humanRationale": "LinkedIn doesn't allow sharing passwords — accounts accessed from multiple locations get flagged and restricted. We use official admin roles for the Company Page and agree on a simple approval routine for the leader's personal posts.",
    "actionGuide": [
      "Ask for Super Admin or Content Admin role on the Panel Tech LinkedIn Company Page for it@tadbeertt.com.",
      "Find out who the designated leader is (e.g., Managing Director or GM).",
      "Review their current profile: headline, summary, connections, and overall completeness.",
      "Agree on the posting approach: We prepare the content and media; the leader either posts it directly or reviews and approves it first."
    ],
    "copyTemplates": [
      {
        "label": "Instructions to Give Admin Access",
        "content": "To give us admin access to your LinkedIn Company Page:\n\n1. Open your Company Page in admin view on LinkedIn.\n2. Click 'Settings' (left menu) → 'Manage admins'.\n3. Click 'Add admin' and search for our account or enter: it@tadbeertt.com\n4. Set the role to 'Super admin' or 'Content admin' and save.\n\nNo passwords are shared — LinkedIn handles it through roles."
      }
    ],
    "claudeInstructions": "Record the designated leader's name, current headline, and bio in context.md Section 1.4.",
    "links": [
      {
        "label": "LinkedIn Campaign Manager / Page Admin",
        "url": "https://www.linkedin.com"
      }
    ],
    "checklist": [
      {
        "id": "c-08-1",
        "text": "Received admin access on Company Page",
        "done": false
      },
      {
        "id": "c-08-2",
        "text": "Reviewed the leader's personal profile",
        "done": false
      },
      {
        "id": "c-08-3",
        "text": "Agreed on posting and approval workflow",
        "done": false
      }
    ],
    "status": "not-started"
  },
  {
    "id": "STEP-09",
    "week": "Week 1",
    "weekIndex": 1,
    "deliverable": "Search & AI Visibility",
    "tag": "Search & AI",
    "title": "Get Search Console & Analytics Access",
    "shortDesc": "Get permission to see how the website performs in Google Search so we can track improvements.",
    "humanRationale": "Without Search Console access, we can't see which searches bring people to the website, what pages have errors, or how many clicks they're getting. We need this before we can write the developer's fix list.",
    "actionGuide": [
      "Ask the client to add it@tadbeertt.com as a 'Full User' or 'Owner' on Google Search Console.",
      "Check if Google Analytics 4 (GA4) is set up and get access to that too.",
      "If Search Console doesn't exist yet, send the developer a DNS verification code or HTML tag to set it up.",
      "Note down the current baseline numbers: how many pages are indexed, top search queries, and click counts."
    ],
    "copyTemplates": [
      {
        "label": "Instructions for the Client",
        "content": "To give us access to Google Search Console:\n\n1. Go to search.google.com/search-console\n2. Click Settings → Users and permissions\n3. Click 'Add user' and enter: it@tadbeertt.com\n4. Set Permission to 'Full' and click Add.\n\nThis lets us see how your website appears in Google Search results."
      }
    ],
    "claudeInstructions": "Store the Search Console property URL and starting metrics in context.md.",
    "links": [
      {
        "label": "Google Search Console",
        "url": "https://search.google.com/search-console"
      }
    ],
    "checklist": [
      {
        "id": "c-09-1",
        "text": "Search Console access granted",
        "done": false
      },
      {
        "id": "c-09-2",
        "text": "Google Analytics access confirmed",
        "done": false
      },
      {
        "id": "c-09-3",
        "text": "Noted down current search performance baseline",
        "done": false
      }
    ],
    "status": "not-started"
  },
  {
    "id": "STEP-10",
    "week": "Week 2",
    "weekIndex": 2,
    "deliverable": "LinkedIn Management",
    "tag": "LinkedIn",
    "title": "Write LinkedIn Company & Leader Profile Copy",
    "shortDesc": "Draft the About section, tagline, and leader headline using real company data. Keep it human and authentic.",
    "humanRationale": "Generic corporate language puts B2B buyers to sleep. We write profile copy that sounds like a real Omani industrial leader — direct, factual, and confident — not like it was generated by a robot.",
    "actionGuide": [
      "Load all verified company info (context.md + brochures) into Claude.",
      "Draft: Company Tagline (120 characters), About Section (2,000 characters), Leader Headline (220 characters) and Leader Summary.",
      "Review internally (Ismail / Aravind) to check tone and add industry-specific touches.",
      "Send the drafts to Panel Tech leadership for review and written approval."
    ],
    "copyTemplates": [
      {
        "label": "Prompt to Use with Claude",
        "content": "Using the company facts in context.md, write:\n1. A 120-character LinkedIn Company Tagline.\n2. A 2,000-character LinkedIn Company 'About' section.\n3. A headline and summary for the General Manager.\n\nIMPORTANT RULES:\n- Write at an 8th-grade reading level. Simple, direct sentences.\n- No em-dashes (—). No fancy punctuation.\n- Never use words like: delve, testament, beacon, synergy, elevate, cutting-edge, paramount, robust.\n- Write like a straightforward factory owner in Oman who's proud of what they build.\n- Focus on: Barka factory since 2009, ISO + Civil Defence certifications, and 3-5 day delivery."
      }
    ],
    "claudeInstructions": "Apply the anti-jargon prompt rules. Save approved copy into content.md.",
    "links": [
      {
        "label": "Project Plan (Page 1-2)",
        "url": "#"
      }
    ],
    "checklist": [
      {
        "id": "c-10-1",
        "text": "Generated draft using Claude with simple-language rules",
        "done": false
      },
      {
        "id": "c-10-2",
        "text": "Internal review done (Ismail / Aravind)",
        "done": false
      },
      {
        "id": "c-10-3",
        "text": "Sent draft to client for review and sign-off",
        "done": false
      }
    ],
    "status": "not-started"
  },
  {
    "id": "STEP-11",
    "week": "Week 2",
    "weekIndex": 2,
    "deliverable": "Search & AI Visibility",
    "tag": "Search & AI",
    "title": "Send the Website Fix List to the Developer",
    "shortDesc": "Give the web developer a clear, numbered list of what to fix so the site shows up better in Google and AI search.",
    "humanRationale": "Search engines and AI tools like ChatGPT read website code to find answers. If the code is messy, links are broken, or product descriptions are duplicated, these tools skip over the website entirely.",
    "actionGuide": [
      "Write a clear, numbered developer fix document.",
      "Include: remove all 'umair.usamawork.com' staging links, add proper page titles and descriptions, fix the three different spellings of the company name.",
      "Provide unique product descriptions for 10 product pages (most currently use the same one-liner).",
      "Add structured data code (Schema markup) so Google understands what each page is about.",
      "Convert product specs trapped in images/PDFs into actual text on the page."
    ],
    "copyTemplates": [
      {
        "label": "Cover Message for the Developer",
        "content": "Hi Developer Team,\n\nAttached is our 'Website Fix List for Search Engines'. Please focus on these 5 things:\n\n1. Replace all old test links (umair.usamawork.com) with the live website address.\n2. Add the structured data code we've provided (helps Google understand each page).\n3. Replace the repeated one-line product descriptions with the unique ones we've written.\n4. Convert product tables that are currently images into real HTML tables.\n5. Make sure the company name is spelled the same way in every page title.\n\nHappy to jump on a quick call if anything's unclear!"
      }
    ],
    "claudeInstructions": "Reference the separate Website SEO and AI Visibility Plan document.",
    "links": [
      {
        "label": "Website SEO Plan Spec",
        "url": "https://claude.ai/artifact/9AGwbvzDtLc62WM6UJa2oS"
      }
    ],
    "checklist": [
      {
        "id": "c-11-1",
        "text": "Wrote the developer fix list and schema code",
        "done": false
      },
      {
        "id": "c-11-2",
        "text": "Sent it to the developer and client",
        "done": false
      },
      {
        "id": "c-11-3",
        "text": "Scheduled a check-in to review their test site",
        "done": false
      }
    ],
    "status": "not-started"
  },
  {
    "id": "STEP-12",
    "week": "Week 2",
    "weekIndex": 2,
    "deliverable": "Google Business Profile",
    "tag": "Google",
    "title": "Improve Google Profile & Prepare for Verification",
    "shortDesc": "Add business categories, hours, and descriptions. Brief the Barka team on how to do the video verification.",
    "humanRationale": "Google may ask Panel Tech to record a live video walkthrough of the factory to prove the business is real. Someone at the Barka site needs to know what to show and how to do it, so we're not scrambling on the day.",
    "actionGuide": [
      "Update the business categories to: 'Sandwich panel manufacturer', 'Insulation contractor', 'Steel distributor'.",
      "Add a bilingual (English + Arabic) company description focused on the Barka manufacturing facility.",
      "Set opening hours: Sunday to Thursday 08:00–17:00 (closed Friday & Saturday).",
      "Brief someone at the Barka factory on how to do the Google video verification: show the signage outside, walk through reception, show the production floor and equipment."
    ],
    "copyTemplates": [
      {
        "label": "Video Verification Guide for the Barka Team",
        "content": "If Google asks for video verification, here's what to do:\n\n1. Record on your phone in ONE continuous take (no editing).\n2. Start outside: Show the building and the 'Panel Tech International LLC' sign.\n3. Walk inside: Show the reception area, any business license/CR on the wall.\n4. Go to production: Show the panel manufacturing line, steel coils, finished panels.\n5. Show you have access to staff-only areas (like unlocking an office door).\n\nKeep the camera steady and the video under 5 minutes."
      }
    ],
    "claudeInstructions": "Draft a bilingual Google Business description in content.md Section 6.11.",
    "links": [
      {
        "label": "Google Business Manager",
        "url": "https://business.google.com"
      }
    ],
    "checklist": [
      {
        "id": "c-12-1",
        "text": "Updated business categories and hours",
        "done": false
      },
      {
        "id": "c-12-2",
        "text": "Added bilingual business description",
        "done": false
      },
      {
        "id": "c-12-3",
        "text": "Briefed Barka factory contact on video verification",
        "done": false
      }
    ],
    "status": "not-started"
  },
  {
    "id": "STEP-13",
    "week": "Week 2",
    "weekIndex": 2,
    "deliverable": "WhatsApp Business",
    "tag": "WhatsApp",
    "title": "Set Up WhatsApp Business Profile & Product Catalog",
    "shortDesc": "Build a professional WhatsApp profile and upload the main products so buyers can browse them in the chat.",
    "humanRationale": "Contractors in Oman regularly request quotes and specs over WhatsApp. Having a structured product catalog inside the chat lets them browse panels, thicknesses, and ratings without us needing to send files manually every time.",
    "actionGuide": [
      "Set up the profile: official logo as the photo, display name, factory address on the map, email, and website link.",
      "Upload the main product lines into WhatsApp's catalog: PIR Sandwich Panels, Cold Room Panels, Cold Store Doors, Corrugated Sheets, Z & C Purlins.",
      "Add photos, standard thicknesses (40mm–150mm), and key certifications to each product.",
      "Write and activate the default greeting message and the after-hours auto-reply."
    ],
    "copyTemplates": [
      {
        "label": "WhatsApp Greeting Message",
        "content": "Thank you for reaching out to Panel Tech International LLC — Barka's manufacturer of insulated sandwich panels and cold store solutions.\n\nPlease reply with:\n1. Product Specs & Catalog\n2. Request a Quotation\n3. Cold Room & Door Inquiries\n4. Talk to a Sales Engineer"
      }
    ],
    "claudeInstructions": "Format catalog titles and descriptions in context.md Section 1.7.",
    "links": [
      {
        "label": "WhatsApp Business Manager",
        "url": "https://business.whatsapp.com"
      }
    ],
    "checklist": [
      {
        "id": "c-13-1",
        "text": "Set up WhatsApp Business profile fields",
        "done": false
      },
      {
        "id": "c-13-2",
        "text": "Uploaded 5 main product catalog items",
        "done": false
      },
      {
        "id": "c-13-3",
        "text": "Greeting and away messages are live",
        "done": false
      }
    ],
    "status": "not-started"
  },
  {
    "id": "STEP-14",
    "week": "Week 3",
    "weekIndex": 3,
    "deliverable": "LinkedIn Management",
    "tag": "LinkedIn",
    "title": "Get Month 1 Content Calendar Approved & Build ICP Target List",
    "shortDesc": "Send the first month's posting plan for sign-off and curate a list of 150-200 ICP prospects for the client to contact.",
    "humanRationale": "Content needs to balance two goals: bringing in leads and building the brand. Providing the client with a qualified 150-200 ICP list gives their sales team the exact people to contact on LinkedIn (contractors, MEP consultants, procurement heads) without wasting time.",
    "actionGuide": [
      "Present the Month 1 content calendar showing posts for both Company and Leader profiles.",
      "Remind the client: if they don't respond within 3 days, the calendar is considered approved.",
      "Use LinkedIn Search to identify 150-200 Omani ICP prospects: procurement managers, project directors, MEP consultants, and contractors.",
      "Organize the ICP list into a clean sheet (Name, Title, Company, LinkedIn URL) with suggested connection notes for the client to use.",
      "Advise the client's team on safe outreach pacing (10-15 requests per day from their own account)."
    ],
    "copyTemplates": [
      {
        "label": "Calendar Approval Request",
        "content": "Hi Panel Tech Team,\n\nAttached is your Month 1 LinkedIn Content Calendar with 12 scheduled posts across the Company Page and the leader's personal profile.\n\nPlease review and let us know if you'd like any changes within the next 3 business days. As we agreed in the kickoff, if we don't hear back after 3 days, we'll go ahead and schedule everything.\n\nLooking forward to getting started!"
      }
    ],
    "claudeInstructions": "Make sure the calendar follows the 4 content pillars documented in context.md.",
    "links": [
      {
        "label": "Pre-Requisites Doc (Section 8)",
        "url": "#"
      }
    ],
    "checklist": [
      {
        "id": "c-14-1",
        "text": "Sent Month 1 calendar to client",
        "done": false
      },
      {
        "id": "c-14-2",
        "text": "Got sign-off (or 3-day silent approval passed)",
        "done": false
      },
      {
        "id": "c-14-3",
        "text": "Curated list of 150-200 ICP prospects for client",
        "done": false
      }
    ],
    "status": "not-started"
  },
  {
    "id": "STEP-15",
    "week": "Week 3",
    "weekIndex": 3,
    "deliverable": "WhatsApp Business",
    "tag": "WhatsApp",
    "title": "Build & Test the WhatsApp Chatbot",
    "shortDesc": "Write the automated reply flows, test them ourselves, and connect leads to the client's spreadsheet or CRM.",
    "humanRationale": "The chatbot needs to quickly figure out what a buyer wants — a quote, technical specs, or a factory visit — and either answer automatically or pass it to a real person on the sales team.",
    "actionGuide": [
      "Write the chatbot conversation flows based on the most common questions the sales team gets.",
      "Set up paths for: Quotation Request, Technical Specs, Factory Visit Booking, General Sales.",
      "Connect the chatbot output to Panel Tech's Google Sheet or CRM so every lead is captured automatically.",
      "Test everything ourselves using dummy phone numbers before going live."
    ],
    "copyTemplates": [
      {
        "label": "Quotation Flow Script",
        "content": "Bot: To help our sales team prepare your quote within 3 working days, please share:\n1. What type of panel? (PIR / Cold Room PU)\n2. Thickness needed? (50/75/100/150mm)\n3. Approximate area in square meters?\n4. Project location in Oman?\n\n[User replies]\n\nBot: Thank you! Your inquiry has been sent to our Barka sales desk. Someone will get back to you shortly."
      }
    ],
    "claudeInstructions": "Use the common sales questions from context.md Section 1.12 to build chatbot replies.",
    "links": [
      {
        "label": "Meta Business Manager",
        "url": "https://business.facebook.com"
      }
    ],
    "checklist": [
      {
        "id": "c-15-1",
        "text": "Wrote chatbot conversation flows",
        "done": false
      },
      {
        "id": "c-15-2",
        "text": "Connected lead capture to spreadsheet/CRM",
        "done": false
      },
      {
        "id": "c-15-3",
        "text": "Tested everything with dummy numbers",
        "done": false
      }
    ],
    "status": "not-started"
  },
  {
    "id": "STEP-16",
    "week": "Week 3",
    "weekIndex": 3,
    "deliverable": "Google Business Profile",
    "tag": "Google",
    "title": "Finish Google Verification & Add Q&A",
    "shortDesc": "Confirm the Google profile is verified, upload factory photos, and add common buyer questions and answers.",
    "humanRationale": "A Q&A section on Google answers buyer questions before they even call, and it also helps Google understand what Panel Tech does — which improves search rankings for local queries.",
    "actionGuide": [
      "Check that Google has officially approved the profile (green verified badge).",
      "Upload 10 high-quality photos: factory exterior, Barka production lines, finished projects, products.",
      "Write and publish 5 common buyer Q&As (e.g., 'What's your lead time?', 'Do you have Civil Defence certification?').",
      "Set up a simple process for asking happy customers to leave reviews."
    ],
    "copyTemplates": [
      {
        "label": "Example Q&A Entries to Publish",
        "content": "Q: What is Panel Tech's standard delivery time?\nA: We deliver within 3 to 5 working days from approved shop drawings, backed by ready stock at our Barka factory.\n\nQ: Are your panels certified by Oman Civil Defence?\nA: Yes. Our PIR panels are Civil Defence approved by the Royal Oman Police and independently tested by Thomas Bell-Wright International."
      }
    ],
    "claudeInstructions": "Pull certified answers from context.md Section 1.9 for Q&A content.",
    "links": [
      {
        "label": "Google Business Profile Manager",
        "url": "https://business.google.com"
      }
    ],
    "checklist": [
      {
        "id": "c-16-1",
        "text": "Google profile shows the green verified badge",
        "done": false
      },
      {
        "id": "c-16-2",
        "text": "Uploaded 10 factory and product photos",
        "done": false
      },
      {
        "id": "c-16-3",
        "text": "Published 5 buyer Q&A entries",
        "done": false
      }
    ],
    "status": "not-started"
  },
  {
    "id": "STEP-17",
    "week": "Week 3",
    "weekIndex": 3,
    "deliverable": "Search & AI Visibility",
    "tag": "Search & AI",
    "title": "Check Developer Fixes & Submit Directory Listings",
    "shortDesc": "Review what the developer has fixed on the website and list the company in Oman business directories.",
    "humanRationale": "When the company name, phone, and address match exactly across multiple websites and directories, Google trusts the business more and shows it higher in local search results.",
    "actionGuide": [
      "Review the developer's test site: check that staging URLs are gone, unique product descriptions are in place, and the schema code is working.",
      "Submit the company listing to Oman Commercial Directory, Yellow Pages Oman, and Kompass Oman.",
      "Make sure the company name, Barka phone number, and website URL are identical in every single listing."
    ],
    "copyTemplates": [
      {
        "label": "Standard Listing Information",
        "content": "Company: Panel Tech International LLC\nCategory: Sandwich Panels & Insulated Building Systems\nAddress: Industrial Area, Barka, Sultanate of Oman (P.O. Box 391, PC 320)\nPhone: [Business phone number]\nEmail: sales@paneltechintl.com\nWebsite: [Confirmed live domain]\nDescription: Continuous-line manufacturer in Oman since 2009. Supplying PIR roof/wall panels, cold room systems, and steel purlins. ISO 9001 and Civil Defence certified."
      }
    ],
    "claudeInstructions": "Cross-check all directory listing details against context.md to ensure consistency.",
    "links": [
      {
        "label": "Google Rich Results Test",
        "url": "https://search.google.com/test/rich-results"
      }
    ],
    "checklist": [
      {
        "id": "c-17-1",
        "text": "Reviewed developer's fixes using Google's testing tools",
        "done": false
      },
      {
        "id": "c-17-2",
        "text": "Submitted listings to 3 Oman directories",
        "done": false
      },
      {
        "id": "c-17-3",
        "text": "All listings have identical name, phone, and URL",
        "done": false
      }
    ],
    "status": "not-started"
  },
  {
    "id": "STEP-18",
    "week": "Week 4",
    "weekIndex": 4,
    "deliverable": "LinkedIn Management",
    "tag": "LinkedIn",
    "title": "Publish LinkedIn Profiles & Hand Over Outreach Material",
    "shortDesc": "Apply approved copy to both profiles, schedule initial posts, and hand over the ICP list for client outreach.",
    "humanRationale": "Publishing polished profiles before the client begins outreach ensures prospects see an authoritative, credible company presence when they receive a connection request from the leadership team.",
    "actionGuide": [
      "Update the Company Page: banner image, tagline, About section, products section, and website link.",
      "Update the Leader's Profile: headline, About, featured content, and experience entries.",
      "Schedule the first week of approved posts on both profiles.",
      "Hand over the finalized 150-200 ICP prospect list and customized connection templates to the client's sales team so they can begin their direct outreach."
    ],
    "copyTemplates": [
      {
        "label": "Connection Note Template (For Client to Send)",
        "content": "Hi [Name], I noticed your work on commercial projects across Oman. We run the continuous-line sandwich panel factory in Barka — ISO and Civil Defence certified PIR panels with 3-5 day delivery. Would be great to connect for any upcoming projects."
      }
    ],
    "claudeInstructions": "Record the live profile URLs in context.md.",
    "links": [
      {
        "label": "LinkedIn",
        "url": "https://www.linkedin.com"
      }
    ],
    "checklist": [
      {
        "id": "c-18-1",
        "text": "Updated Company Page copy and banners",
        "done": false
      },
      {
        "id": "c-18-2",
        "text": "Updated Leader's personal profile",
        "done": false
      },
      {
        "id": "c-18-3",
        "text": "Scheduled first batch of posts",
        "done": false
      },
      {
        "id": "c-18-4",
        "text": "Handed over ICP prospect list & templates to client for direct outreach",
        "done": false
      }
    ],
    "status": "not-started"
  },
  {
    "id": "STEP-19",
    "week": "Week 4",
    "weekIndex": 4,
    "deliverable": "WhatsApp Business",
    "tag": "WhatsApp",
    "title": "Turn On the WhatsApp Chatbot & Train the Sales Team",
    "shortDesc": "Flip the chatbot live and make sure the sales desk knows how to handle incoming leads.",
    "humanRationale": "Once the bot is live, buyers get instant responses 24/7. But the sales team needs to know how to pick up where the bot leaves off — otherwise leads sit unanswered and we lose the whole point.",
    "actionGuide": [
      "Confirm that Meta has approved the business verification (look for the green badge).",
      "Switch the automated greeting and routing flows to 'live' status.",
      "Run a quick training session with Panel Tech's sales desk: how to see new leads, how to respond to bot handoffs, and how to tag lead status.",
      "Confirm that consent and data handling follow Oman's privacy rules."
    ],
    "copyTemplates": [
      {
        "label": "Sales Desk Quick Guide",
        "content": "How the WhatsApp bot works:\n\n1. When a buyer completes the chatbot flow, you'll get an alert in [Sheet/Email].\n2. Review what they asked for and respond within 2 hours.\n3. Tag the lead as: In Review / Quote Sent / Closed.\n\nThe bot handles initial questions — you handle the real conversations and quotes."
      }
    ],
    "claudeInstructions": "Note the sales escalation contact in context.md Section 7.6.",
    "links": [
      {
        "label": "WhatsApp Manager",
        "url": "https://business.whatsapp.com"
      }
    ],
    "checklist": [
      {
        "id": "c-19-1",
        "text": "Meta Business verification approved",
        "done": false
      },
      {
        "id": "c-19-2",
        "text": "Chatbot switched to live",
        "done": false
      },
      {
        "id": "c-19-3",
        "text": "Sales team trained on handling leads",
        "done": false
      }
    ],
    "status": "not-started"
  },
  {
    "id": "STEP-20",
    "week": "Week 4",
    "weekIndex": 4,
    "deliverable": "Search & AI Visibility",
    "tag": "Search & AI",
    "title": "Run the AI Search Baseline Test",
    "shortDesc": "Ask ChatGPT, Perplexity, and Google 15 buyer questions to see if Panel Tech shows up. Record what we find.",
    "humanRationale": "Modern buyers use AI tools to find suppliers. If we test now, we have a starting point to measure improvement over the next 3-6 months. Without a baseline, we can't prove our work is making a difference.",
    "actionGuide": [
      "Run 15 buyer-style questions across ChatGPT, Perplexity AI, and Google Search.",
      "Questions like: 'Who manufactures sandwich panels in Oman?', 'Cold store panel suppliers Barka', 'Civil Defence certified insulated panels Oman'.",
      "For each query, note: Does Panel Tech appear? Where? Which competitors show up instead?",
      "Save all results in the baseline report."
    ],
    "copyTemplates": [
      {
        "label": "The 15 Test Questions",
        "content": "1. Who are the top sandwich panel manufacturers in Oman?\n2. Where to buy PIR cold room panels in Barka?\n3. Insulated roof and wall panel suppliers in Muscat.\n4. Civil Defence certified sandwich panels Oman.\n5. Continuous line sandwich panel factory Oman.\n6. Cold store door manufacturers Oman.\n7. Thomas Bell-Wright certified panels Oman.\n8. Steel Z and C purlin manufacturers Oman.\n9. Corrugated metal roofing sheets Barka.\n10. Fast delivery sandwich panels Oman 3 to 5 days.\n11. Commercial cold storage warehouse panels GCC.\n12. Insulated panel factories established before 2010 Oman.\n13. Polyurethane sandwich panel manufacturer Barka.\n14. Panel Tech International LLC products and certifications.\n15. Best insulated panel suppliers for industrial construction Oman."
      }
    ],
    "claudeInstructions": "Save the baseline results matrix in content.md Section 6.",
    "links": [
      {
        "label": "Perplexity AI",
        "url": "https://www.perplexity.ai"
      },
      {
        "label": "ChatGPT",
        "url": "https://chatgpt.com"
      }
    ],
    "checklist": [
      {
        "id": "c-20-1",
        "text": "Ran 15 queries on ChatGPT",
        "done": false
      },
      {
        "id": "c-20-2",
        "text": "Ran 15 queries on Perplexity AI",
        "done": false
      },
      {
        "id": "c-20-3",
        "text": "Ran 15 queries on Google Search",
        "done": false
      },
      {
        "id": "c-20-4",
        "text": "Compiled the results into the baseline report",
        "done": false
      }
    ],
    "status": "not-started"
  },
  {
    "id": "STEP-21",
    "week": "Week 4",
    "weekIndex": 4,
    "deliverable": "Onboarding & Governance",
    "tag": "Governance",
    "title": "Deliver the Baseline Report & Send the Final Invoice",
    "shortDesc": "Compile everything into one report, present it to the client, send the final 20% invoice, and move to monthly work.",
    "humanRationale": "A clean, thorough baseline report shows the client exactly where they started and establishes our authority. It also triggers the final setup payment (95 OMR) — which is tied to us delivering the work, not waiting for Google or Meta to approve things.",
    "actionGuide": [
      "Compile the Month 1 Baseline Report: LinkedIn followers/views, Google profile views/calls, Search Console clicks, WhatsApp conversations, and AI search test results.",
      "Present the report in a 30-minute call with Panel Tech leadership.",
      "Send the final 20% setup invoice (95 OMR) — remember, payment is for our completed work, not for platform approvals.",
      "Transition into the monthly 620 OMR retainer routine."
    ],
    "copyTemplates": [
      {
        "label": "Invoice Cover Message",
        "content": "Hi Panel Tech Team,\n\nWe're pleased to deliver the complete Digital Presence Setup & Baseline Report. All 5 core deliverables have been built and deployed.\n\nAttached is the final 20% setup invoice (95 OMR).\n\nStarting next week, we move into monthly management and reporting under the retainer. Looking forward to growing your digital presence together!"
      }
    ],
    "claudeInstructions": "Archive all setup records. Create a clean template from this project for future industrial clients.",
    "links": [
      {
        "label": "Delivery Plan (Page 5 & 7)",
        "url": "#"
      }
    ],
    "checklist": [
      {
        "id": "c-21-1",
        "text": "Compiled the complete Baseline Report",
        "done": false
      },
      {
        "id": "c-21-2",
        "text": "Presented report to client (30-min call)",
        "done": false
      },
      {
        "id": "c-21-3",
        "text": "Sent the final 20% invoice (95 OMR)",
        "done": false
      },
      {
        "id": "c-21-4",
        "text": "Monthly retainer (620 OMR/mo) activated",
        "done": false
      }
    ],
    "status": "not-started"
  }
];

  const DEFAULT_GUARDRAILS = [
    {
      id: "GR-01",
      sort_order: 1,
      title: "Rockwool Product Mention",
      context: "Client explicitly instructed not to mention Rockwool on the new website, though it appeared in earlier materials.",
      operating_procedure: "Clarify with client during kickoff. Exclude from all public search and LinkedIn copy until written approval.",
      status_label: "Strict Hold",
      severity: "warning"
    },
    {
      id: "GR-02",
      sort_order: 2,
      title: "Factory Capacity Verification",
      context: "Website shows 10,000 m²/day on homepage versus 1,050 m²/day in manufacturing section.",
      operating_procedure: "Confirm legally provable continuous line capacity. Lock figure in context.md Section 1.8 before publishing.",
      status_label: "Critical Blocker",
      severity: "critical"
    },
    {
      id: "GR-03",
      sort_order: 3,
      title: "Staging Links in Navigation",
      context: "Several website links point to temporary developer address (umair.usamawork.com) instead of live domain.",
      operating_procedure: "Top priority item on developer fix list. Never link any external profile or campaign to staging URL.",
      status_label: "Critical Blocker",
      severity: "critical"
    },
    {
      id: "GR-04",
      sort_order: 4,
      title: "Meta Verification Lead Time",
      context: "WhatsApp chatbot routing requires Meta Business verification approval (takes 5 to 10 business days).",
      operating_procedure: "Submit Commercial Registration and business verification in Week 1. Do not defer to Week 2.",
      status_label: "In Progress",
      severity: "warning"
    },
    {
      id: "GR-05",
      sort_order: 5,
      title: "Google Business Profile Stability",
      context: "Modifying the business phone, address, or primary category can trigger Google automated re-verification.",
      operating_procedure: "Make incremental additions only (categories, services, Q&A). Do not modify core identifiers unless verified incorrect.",
      status_label: "Protected",
      severity: "safe"
    },
    {
      id: "GR-06",
      sort_order: 6,
      title: "Data Privacy & Consent (Oman PDPL)",
      context: "WhatsApp chatbot captures prospect contact and project information into internal spreadsheets/CRM.",
      operating_procedure: "Ensure explicit opt-in messaging consent in compliance with Oman Personal Data Protection Law.",
      status_label: "Compliant",
      severity: "safe"
    }
  ];

  const DEFAULT_COMMERCIALS = {
    badge: "80% Invoiced",
    summary: "Commercials: 475 OMR Setup (380 OMR paid, 95 OMR on delivery). Monthly retainer: 620 OMR."
  };

  const WORKSTREAMS = [
    { id: "Governance", label: "Onboarding & Governance", icon: "📋" },
    { id: "LinkedIn", label: "LinkedIn Management", icon: "💼" },
    { id: "Google", label: "Google Business Profile", icon: "📍" },
    { id: "WhatsApp", label: "WhatsApp & Automation", icon: "💬" },
    { id: "Search & AI", label: "Search & AI Visibility", icon: "🔍" }
  ];

  const BAR_TRACKS = [
    { label: "LinkedIn Management", tag: "LinkedIn" },
    { label: "Google Business Profile", tag: "Google" },
    { label: "WhatsApp & Automation", tag: "WhatsApp" },
    { label: "Search & AI Visibility", tag: "Search & AI" },
    { label: "Onboarding & Blockers", tag: "Governance" }
  ];

  const STAGES_CONFIG = [
    { index: 0, level: "Stage 0 · Days 1 to 3", title: "Foundational Prerequisites", meta: "Commercial Registration, Barka capacity verification, live domain confirmation, dedicated WhatsApp line, Google access." },
    { index: 1, level: "Stage 1 · Week 1", title: "Onboarding & Access Delegation", meta: "Project kickoff call, 20-min access setup, Meta business verification submission, Search Console integration." },
    { index: 2, level: "Stage 2 · Week 2", title: "Profile Build & Technical Fixes", meta: "LinkedIn profile copywriting, developer SEO fix list handover, Google profile enrichment, WhatsApp catalog upload." },
    { index: 3, level: "Stage 3 · Week 3", title: "Verification & Chatbot Testing", meta: "150-200 decision-maker target list, WhatsApp chatbot testing & CRM routing, Google verification completion, Oman directory citations." },
    { index: 4, level: "Stage 4 · Week 4", title: "Deployment & Project Handover", meta: "Turn on live WhatsApp routing, schedule LinkedIn content cadence, execute 15-query AI search audit, deliver final report & invoice." }
  ];

  const PACING_MESSAGES = {
    zero: "Pacing: Initializing foundational prerequisites.",
    early: "Pacing: Resolving onboarding and account delegation.",
    mid: "Pacing: Profile build and developer fix list active.",
    late: "Pacing: Approaching final verification and go-live.",
    complete: "Pacing: All 21 deliverables successfully fulfilled."
  };

  let appState = {
    steps: JSON.parse(JSON.stringify(DEFAULT_STEPS)),
    guardrails: JSON.parse(JSON.stringify(DEFAULT_GUARDRAILS)),
    commercials: Object.assign({}, DEFAULT_COMMERCIALS),
    activeTab: "home",
    filterDeliverable: "all",
    selectedStepId: null
  };

  const supabaseClient = S.createSupabaseClient({
    persistSession: false,
    autoRefreshToken: false,
    detectSessionInUrl: false
  });
  let syncBroadcastClientChannel = null;
  let syncBroadcastOpsChannel = null;
  let realtimeOpsChannel = null;
  let realtimePublicChannel = null;
  let toastTimer = null;

  function showToast(msg) {
    const t = document.getElementById("toast");
    const m = document.getElementById("toastMsg");
    if (!t || !m) return;
    m.textContent = msg;
    t.classList.add("vis");
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove("vis"), 2600);
  }

  function mapMilestoneRow(row, fallbackStep) {
    const base = fallbackStep || {};
    const checklist = Array.isArray(row.checklist)
      ? row.checklist
          .filter((c) => c && typeof c.id === "string" && typeof c.text === "string")
          .map((c) => ({
            id: c.id,
            text: c.text,
            done: Boolean(c.done)
          }))
      : (base.checklist || []);

    return {
      id: String(row.id || base.id || ""),
      stepNum: Number(row.step_num || base.stepNum || 0),
      week: String(row.week || base.week || ""),
      weekIndex: Number(row.week_index ?? base.weekIndex ?? 0),
      deliverable: String(row.deliverable || base.deliverable || ""),
      tag: String(row.tag || base.tag || ""),
      title: String(row.title || base.title || ""),
      shortDesc: String(row.short_desc || base.shortDesc || ""),
      status: S.sanitizeStatus(row.status || base.status),
      humanRationale: String(row.human_rationale || base.humanRationale || ""),
      actionGuide: Array.isArray(row.action_guide) ? row.action_guide.map(String) : (base.actionGuide || []),
      copyTemplates: Array.isArray(row.copy_templates)
        ? row.copy_templates
            .filter((t) => t && typeof t.label === "string" && typeof t.content === "string")
            .map((t) => ({ label: t.label, content: t.content }))
        : (base.copyTemplates || []),
      claudeInstructions: String(row.claude_instructions || base.claudeInstructions || ""),
      links: Array.isArray(row.links)
        ? row.links
            .filter((l) => l && typeof l.label === "string")
            .map((l) => ({ label: l.label, url: S.sanitizeUrl(l.url) }))
        : (base.links || []),
      checklist
    };
  }

  function persistClientStatusCache() {
    try {
      const compact = appState.steps.map((s) => ({
        id: s.id,
        status: S.sanitizeStatus(s.status)
      }));
      localStorage.setItem(CLIENT_STATUS_CACHE_KEY, JSON.stringify({ steps: compact }));
    } catch (_) {}
  }

  function persistOpsCache() {
    try {
      const compact = appState.steps.map((s) => ({
        id: s.id,
        status: S.sanitizeStatus(s.status),
        checklist: (s.checklist || []).map((c) => ({ id: c.id, done: Boolean(c.done) }))
      }));
      localStorage.setItem(OPS_STORAGE_KEY, JSON.stringify({ steps: compact }));
    } catch (_) {}
  }

  function loadLocalOpsCache() {
    try {
      const raw = localStorage.getItem(OPS_STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (!parsed || !Array.isArray(parsed.steps)) return;
      const map = new Map(parsed.steps.map((s) => [s.id, s]));
      appState.steps = appState.steps.map((orig) => {
        const saved = map.get(orig.id);
        if (!saved) return orig;
        const chkMap = new Map(
          Array.isArray(saved.checklist) ? saved.checklist.map((c) => [c.id, Boolean(c.done)]) : []
        );
        return {
          ...orig,
          status: S.sanitizeStatus(saved.status || orig.status),
          checklist: (orig.checklist || []).map((c) => ({
            ...c,
            done: chkMap.has(c.id) ? chkMap.get(c.id) : c.done
          }))
        };
      });
    } catch (err) {
      console.error("Storage load error:", err);
    }
  }

  function broadcastLocalUpdate(step) {
    if (syncBroadcastClientChannel) {
      try {
        syncBroadcastClientChannel.postMessage({
          type: "MILESTONE_UPDATED",
          stepId: step.id,
          status: S.sanitizeStatus(step.status)
        });
      } catch (_) {}
    }
    if (syncBroadcastOpsChannel) {
      try {
        syncBroadcastOpsChannel.postMessage({
          type: "OPS_MILESTONE_UPDATED",
          stepId: step.id,
          status: S.sanitizeStatus(step.status),
          checklist: step.checklist
        });
      } catch (_) {}
    }
  }

  function refreshOpenModalIfNeeded(stepId) {
    if (appState.selectedStepId && (!stepId || appState.selectedStepId === stepId)) {
      openModal(appState.selectedStepId);
    }
  }

  async function pushStepToSupabase(stepId) {
    const step = appState.steps.find((s) => s.id === stepId);
    if (!step) return false;

    broadcastLocalUpdate(step);
    persistClientStatusCache();
    persistOpsCache();

    if (!supabaseClient) {
      S.updateSyncUI("connecting", "Local Cache");
      return false;
    }

    S.updateSyncUI("connecting", "Saving to Cloud...");
    try {
      const { data, error } = await supabaseClient
        .from("project_milestones")
        .update({
          status: S.sanitizeStatus(step.status),
          checklist: step.checklist,
          updated_at: new Date().toISOString()
        })
        .eq("id", stepId)
        .select("id,status,checklist,updated_at")
        .single();

      if (error || !data) {
        console.warn("Supabase update warning (using local cache):", error ? error.message : "No row updated");
        S.updateSyncUI("connecting", "Local Cache");
        return false;
      }

      if (realtimePublicChannel) {
        try {
          await realtimePublicChannel.send({
            type: "broadcast",
            event: "milestone_changed",
            payload: { stepId: step.id }
          });
        } catch (broadcastErr) {
          console.warn("Public portal notify warning:", broadcastErr);
        }
      }

      S.updateSyncUI("connected", "Saved to Cloud");
      setTimeout(() => S.updateSyncUI("connected", "Supabase Live"), 2000);
      return true;
    } catch (err) {
      console.warn("Supabase network warning (using local cache):", err);
      S.updateSyncUI("connecting", "Local Cache");
      return false;
    }
  }

  function commitStepChange(step) {
    persistClientStatusCache();
    persistOpsCache();
    updateAll();
    refreshOpenModalIfNeeded(step.id);
    pushStepToSupabase(step.id);
  }

  async function fetchSupabaseLiveState() {
    if (!supabaseClient) {
      S.updateSyncUI("connecting", "Local Cache");
      return false;
    }
    S.updateSyncUI("connecting", "Syncing Cloud...");
    try {
      const { data, error } = await supabaseClient
        .from("project_milestones")
        .select("*")
        .order("step_num", { ascending: true });

      if (error || !Array.isArray(data) || data.length === 0) {
        if (error) console.warn("Supabase milestones query warning:", error.message);
        S.updateSyncUI("connecting", "Local Cache");
        return false;
      }

      const fallbackMap = new Map(appState.steps.map((s) => [s.id, s]));
      appState.steps = data.map((row) => mapMilestoneRow(row, fallbackMap.get(row.id)));
      persistClientStatusCache();
      persistOpsCache();
      updateAll();
      refreshOpenModalIfNeeded();
      S.updateSyncUI("connected", "Supabase Live");
      return true;
    } catch (err) {
      console.warn("Supabase fetch warning:", err);
      S.updateSyncUI("connecting", "Local Cache");
      return false;
    }
  }

  async function fetchInternalExtras() {
    if (!supabaseClient) return;
    try {
      const [guardrailsRes, metaRes] = await Promise.all([
        supabaseClient.from("project_guardrails").select("*").order("sort_order", { ascending: true }),
        supabaseClient.from("project_meta").select("key,value")
      ]);

      if (!guardrailsRes.error && Array.isArray(guardrailsRes.data) && guardrailsRes.data.length > 0) {
        appState.guardrails = guardrailsRes.data;
        renderGuardrails();
      }
      if (!metaRes.error && Array.isArray(metaRes.data)) {
        const comm = metaRes.data.find((r) => r.key === "commercials");
        if (comm && comm.value) {
          appState.commercials = comm.value;
          renderCommercials();
        }
      }
    } catch (err) {
      console.warn("Internal extras fetch warning:", err);
    }
  }

  function initSyncLayers() {
    if (typeof BroadcastChannel !== "undefined") {
      try {
        syncBroadcastClientChannel = new BroadcastChannel("panel_tech_a1_sync");
        syncBroadcastOpsChannel = new BroadcastChannel("panel_tech_ops_sync");
        syncBroadcastOpsChannel.onmessage = (e) => {
          if (e.data && e.data.type === "OPS_MILESTONE_UPDATED" && typeof e.data.stepId === "string") {
            const s = appState.steps.find((x) => x.id === e.data.stepId);
            if (s) {
              s.status = S.sanitizeStatus(e.data.status);
              if (Array.isArray(e.data.checklist)) {
                const map = new Map(e.data.checklist.map((c) => [c.id, Boolean(c.done)]));
                s.checklist = s.checklist.map((c) => ({
                  ...c,
                  done: map.has(c.id) ? map.get(c.id) : c.done
                }));
              }
              persistClientStatusCache();
              persistOpsCache();
              updateAll();
              refreshOpenModalIfNeeded(s.id);
              S.updateSyncUI("connected", "Live Synced");
              setTimeout(() => S.updateSyncUI("connected", "Supabase Live"), 2000);
            }
          }
        };
      } catch (err) {
        console.warn("BroadcastChannel error:", err);
      }
    }

    if (supabaseClient) {
      try {
        realtimePublicChannel = supabaseClient.channel("portal_public_sync", {
          config: { broadcast: { self: false } }
        });
        realtimePublicChannel.subscribe();

        realtimeOpsChannel = supabaseClient.channel("ops_tracker_realtime", {
          config: { broadcast: { self: false } }
        });

        realtimeOpsChannel
          .on(
            "postgres_changes",
            { event: "*", schema: "public", table: "project_milestones" },
            (payload) => {
              if (!payload.new || !payload.new.id) return;
              const live = payload.new;
              const s = appState.steps.find((x) => x.id === live.id);
              if (s) {
                s.status = S.sanitizeStatus(live.status || s.status);
                if (Array.isArray(live.checklist)) {
                  const map = new Map(live.checklist.map((c) => [c.id, Boolean(c.done)]));
                  s.checklist = s.checklist.map((c) => ({
                    ...c,
                    done: map.has(c.id) ? map.get(c.id) : c.done
                  }));
                }
                persistClientStatusCache();
                persistOpsCache();
                updateAll();
                refreshOpenModalIfNeeded(s.id);
                S.updateSyncUI("connected", "Live Synced");
                setTimeout(() => S.updateSyncUI("connected", "Supabase Live"), 2000);
              }
            }
          )
          .subscribe((status) => {
            if (status === "SUBSCRIBED") {
              S.updateSyncUI("connected", "Supabase Live");
            } else if (status === "CLOSED" || status === "CHANNEL_ERROR") {
              S.updateSyncUI("connecting", "Local Cache");
            }
          });
      } catch (err) {
        console.warn("Realtime subscription error:", err);
      }
    }

    window.addEventListener("focus", () => fetchSupabaseLiveState());
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "visible") fetchSupabaseLiveState();
    });
    window.addEventListener("storage", (e) => {
      if (e.key === OPS_STORAGE_KEY) {
        loadLocalOpsCache();
        updateAll();
        refreshOpenModalIfNeeded();
      }
    });

    setInterval(fetchSupabaseLiveState, 20000);
  }

  function renderCommercials() {
    const badgeEl = document.getElementById("commercialsBadge");
    const summaryEl = document.getElementById("commercialsSummary");
    if (!badgeEl || !summaryEl) return;
    if (!appState.commercials) {
      badgeEl.textContent = "—";
      summaryEl.textContent = "Commercials unavailable.";
      return;
    }
    badgeEl.textContent = String(appState.commercials.badge || "—");
    summaryEl.textContent = String(appState.commercials.summary || "");
  }

  function renderGuardrails() {
    const tbody = document.getElementById("guardrailsBody");
    if (!tbody) return;
    tbody.innerHTML = "";

    appState.guardrails.forEach((g) => {
      const sev = S.sanitizeSeverity(g.severity);
      let badgeClass = "wr";
      if (sev === "critical") badgeClass = "cr2";
      else if (sev === "safe") badgeClass = "st2";

      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td data-label="Risk / Guardrail"><strong>${S.escapeHtml(g.title)}</strong></td>
        <td data-label="Context & Background">${S.escapeHtml(g.context)}</td>
        <td data-label="Operating Procedure">${S.escapeHtml(g.operating_procedure)}</td>
        <td data-label="Status"><span class="rb ${badgeClass}">${S.escapeHtml(g.status_label)}</span></td>
      `;
      tbody.appendChild(tr);
    });
  }

  function updateAll() {
    const m = S.calculateMetrics(appState.steps);

    document.getElementById("hStatusText").textContent = `${m.completedSteps} / ${m.totalSteps} Milestones (${m.milestonePct}%)`;
    document.getElementById("hStage").textContent = `Stage ${m.currentStageIndex + 1} of 5 · ${STAGES_CONFIG[m.currentStageIndex].title}`;
    document.getElementById("completionBadgeText").textContent = `${m.milestonePct}% Complete`;
    document.getElementById("milestoneSummary").textContent = `${m.completedSteps} of ${m.totalSteps}`;
    document.getElementById("greetLine").textContent = `${S.getTimeGreeting()} · Executive Briefing`;

    const nextStep = appState.steps.find((s) => s.status !== "completed");
    const briefEl = document.getElementById("briefText");
    if (!nextStep) {
      briefEl.innerHTML =
        "<strong>Delivery Complete:</strong> All 21 deliverables across LinkedIn, Google Business Profile, WhatsApp Automation, and Search Visibility have been successfully deployed. Ready to transition into ongoing monthly management.";
    } else {
      briefEl.innerHTML =
        `Phase 1 delivery is currently at <strong>${S.escapeHtml(STAGES_CONFIG[m.currentStageIndex].level)} (${m.milestonePct}% complete)</strong>. ` +
        `<strong>${m.completedSteps} of ${m.totalSteps}</strong> deliverables completed. Immediate action required: ` +
        `<strong>${S.escapeHtml(nextStep.title)}</strong>.`;
    }

    S.renderRingsAndVelocity(m, m.subtaskPct, PACING_MESSAGES);
    S.renderDeliverableBars("barStack", appState.steps, BAR_TRACKS);
    S.renderWorkstreamCards("wsCardsContainer", appState.steps, WORKSTREAMS, "Done");
    renderRoadmap(m);
    renderWeeklyProgress(m);
    renderKanban();
    renderChecklists();
    renderCommercials();
    renderGuardrails();
  }

  function renderRoadmap(m) {
    const box = document.getElementById("stairBox");
    if (!box) return;
    box.innerHTML = "";

    STAGES_CONFIG.forEach((st) => {
      const allInStage = appState.steps.filter((s) => s.weekIndex === st.index);
      const isDone = allInStage.length > 0 && allInStage.every((s) => s.status === "completed");
      const isActive = st.index === m.currentStageIndex && !isDone;

      const filtered = allInStage.filter(
        (s) => appState.filterDeliverable === "all" || s.tag === appState.filterDeliverable
      );
      if (filtered.length === 0 && appState.filterDeliverable !== "all") return;

      const stageEl = document.createElement("div");
      stageEl.className = `sf ${isDone ? "fd" : ""} ${isActive ? "at" : ""}`;
      const completedInStage = allInStage.filter((s) => s.status === "completed").length;

      stageEl.innerHTML = `
        <div class="fp2">
          <div>
            ${isActive ? '<div class="cp"><span class="pd"></span> Active Stage</div>' : ""}
            <div class="lv">${S.escapeHtml(st.level)}</div>
            <h3>${S.escapeHtml(st.title)}</h3>
            <p class="pm">${S.escapeHtml(st.meta)}</p>
          </div>
          <div class="fsb ${isDone ? "dn" : ""}">
            ${isDone ? "✓ Stage Completed" : `${completedInStage} of ${allInStage.length} Completed`}
          </div>
        </div>
        <div class="fg"></div>
      `;

      const grid = stageEl.querySelector(".fg");
      filtered.forEach((step) => {
        const safeStatus = S.sanitizeStatus(step.status);
        const card = document.createElement("div");
        card.className = "sc";
        card.addEventListener("click", () => openModal(step.id));

        const doneSub = (step.checklist || []).filter((c) => c.done).length;
        const totalSub = (step.checklist || []).length;

        card.innerHTML = `
          <div>
            <div class="sch">
              <span class="tg">${S.escapeHtml(step.tag)}</span>
              <span class="sd ${safeStatus}"></span>
            </div>
            <h4>${S.escapeHtml(step.title)}</h4>
            <p>${S.escapeHtml(step.shortDesc)}</p>
          </div>
          <div class="scf">
            <span class="si">${doneSub}/${totalSub} items verified</span>
            <span class="ar">→</span>
          </div>
        `;
        grid.appendChild(card);
      });

      box.appendChild(stageEl);
    });
  }

  function renderWeeklyProgress(m) {
    const container = document.getElementById("weeklyBox");
    if (!container) return;
    container.innerHTML = "";

    STAGES_CONFIG.forEach((st) => {
      const stageSteps = appState.steps.filter((s) => s.weekIndex === st.index);
      const completedCount = stageSteps.filter((s) => s.status === "completed").length;
      const totalCount = stageSteps.length;
      const pct = totalCount ? Math.round((completedCount / totalCount) * 100) : 0;
      const isDone = totalCount > 0 && completedCount === totalCount;
      const isActive = st.index === m.currentStageIndex && !isDone;

      const lane = document.createElement("div");
      lane.className = "wl";
      lane.innerHTML = `
        <div class="wl-h">
          <div>
            <h3>
              ${isActive ? '<span class="pd pd-inline"></span>' : ""}
              ${S.escapeHtml(st.level)}: ${S.escapeHtml(st.title)}
            </h3>
            <p class="stage-meta-sub">${S.escapeHtml(st.meta)}</p>
          </div>
          <div class="wp"><div class="wpf"></div></div>
          <div class="wpt">${pct}% (${completedCount}/${totalCount})</div>
        </div>
        <div class="wl-body"></div>
      `;
      const bar = lane.querySelector(".wpf");
      if (bar) bar.style.width = `${pct}%`;

      const body = lane.querySelector(".wl-body");
      stageSteps.forEach((step) => {
        const doneSub = (step.checklist || []).filter((c) => c.done).length;
        const totalSub = (step.checklist || []).length;
        const safeStatus = S.sanitizeStatus(step.status);
        let iconClass = "";
        if (safeStatus === "completed") iconClass = "done";
        else if (safeStatus === "in-progress") iconClass = "prog";
        else if (safeStatus === "in-review") iconClass = "rev";

        const row = document.createElement("div");
        row.className = "ws";
        row.addEventListener("click", () => openModal(step.id));
        row.innerHTML = `
          <div class="wsi ${iconClass}">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><polyline points="20 6 9 17 4 12"/></svg>
          </div>
          <div class="ws-info">
            <h4>${S.escapeHtml(step.title)}</h4>
            <p>${S.escapeHtml(step.shortDesc)}</p>
          </div>
          <div class="ws-meta">
            <span class="wstg">${S.escapeHtml(step.tag)}</span>
            <span class="wsc">${doneSub}/${totalSub} verified</span>
          </div>
        `;
        body.appendChild(row);
      });

      container.appendChild(lane);
    });
  }

  function renderKanban() {
    const cols = ["not-started", "in-progress", "in-review", "completed"];
    cols.forEach((st, i) => {
      const stack = document.getElementById(`kc${i}`);
      if (stack) stack.innerHTML = "";
      const n = document.getElementById(`kn${i}`);
      if (n) n.textContent = String(appState.steps.filter((s) => s.status === st).length);
    });

    appState.steps.forEach((step) => {
      const idx = cols.indexOf(S.sanitizeStatus(step.status));
      if (idx === -1) return;
      const stack = document.getElementById(`kc${idx}`);
      if (!stack) return;

      const card = document.createElement("div");
      card.className = "sc";
      card.addEventListener("click", () => openModal(step.id));

      const doneSub = (step.checklist || []).filter((c) => c.done).length;
      const totalSub = (step.checklist || []).length;

      card.innerHTML = `
        <div>
          <div class="sch">
            <span class="tg">${S.escapeHtml(step.tag)}</span>
            <span class="kanban-week">${S.escapeHtml(step.week)}</span>
          </div>
          <h4>${S.escapeHtml(step.title)}</h4>
          <p>${S.escapeHtml(step.shortDesc)}</p>
        </div>
        <div class="scf">
          <span class="si">${doneSub}/${totalSub} verified</span>
          <span class="ar">→</span>
        </div>
      `;
      stack.appendChild(card);
    });
  }

  function checkAutoComplete(step) {
    const list = step.checklist || [];
    const all = list.length > 0 && list.every((c) => c.done);
    const any = list.some((c) => c.done);
    if (all && step.status !== "completed") {
      step.status = "completed";
      showToast(`${step.title} marked as Completed`);
    } else if (!all && any && step.status === "not-started") {
      step.status = "in-progress";
    } else if (!any && step.status === "completed") {
      step.status = "in-progress";
    }
  }

  function renderChecklists() {
    const box = document.getElementById("checkBox");
    if (!box) return;
    box.innerHTML = "";

    const groups = [
      { tag: "Governance", label: "Days 1 to 3 · Foundational Setup & Blockers" },
      { tag: "LinkedIn", label: "LinkedIn · Company Page & Leadership Presence" },
      { tag: "Google", label: "Google · Business Profile & Local Search" },
      { tag: "WhatsApp", label: "WhatsApp · Business Profile & Chatbot Routing" },
      { tag: "Search & AI", label: "Search & AI · Website Fixes & Content Visibility" }
    ];

    groups.forEach((grp) => {
      const stepsInGrp = appState.steps.filter((s) => s.tag === grp.tag);
      if (stepsInGrp.length === 0) return;

      let tot = 0;
      let don = 0;
      stepsInGrp.forEach((s) =>
        (s.checklist || []).forEach((c) => {
          tot++;
          if (c.done) don++;
        })
      );

      const el = document.createElement("div");
      el.className = "cg";
      el.innerHTML = `
        <div class="cg-h">
          <h3>${S.escapeHtml(grp.label)}</h3>
          <span class="pm">${don} of ${tot} items verified</span>
        </div>
        <div class="gl"></div>
      `;

      const list = el.querySelector(".gl");
      stepsInGrp.forEach((step) => {
        (step.checklist || []).forEach((chk) => {
          const row = document.createElement("div");
          row.className = "cr";

          const cb = document.createElement("input");
          cb.type = "checkbox";
          cb.className = "cb";
          cb.checked = Boolean(chk.done);
          cb.addEventListener("change", (e) => {
            chk.done = e.target.checked;
            checkAutoComplete(step);
            commitStepChange(step);
          });

          const textWrap = document.createElement("div");
          textWrap.className = `cl ${chk.done ? "ck" : ""}`;
          textWrap.appendChild(document.createTextNode(`${chk.text} `));

          const inspectBtn = document.createElement("button");
          inspectBtn.type = "button";
          inspectBtn.className = "vl";
          inspectBtn.textContent = `Inspect [${step.id}]`;
          inspectBtn.addEventListener("click", (ev) => {
            ev.stopPropagation();
            openModal(step.id);
          });
          textWrap.appendChild(inspectBtn);

          row.appendChild(cb);
          row.appendChild(textWrap);
          list.appendChild(row);
        });
      });

      box.appendChild(el);
    });
  }

  function openModal(stepId) {
    const step = appState.steps.find((s) => s.id === stepId);
    if (!step) return;

    appState.selectedStepId = stepId;
    const mo = document.getElementById("modal");
    const body = document.getElementById("mBody");

    document.getElementById("mTag").textContent = `${step.id} · ${step.deliverable}`;
    const sel = document.getElementById("mSel");
    sel.value = S.sanitizeStatus(step.status);

    sel.onchange = (e) => {
      step.status = S.sanitizeStatus(e.target.value);
      if (step.status === "completed") {
        (step.checklist || []).forEach((c) => {
          c.done = true;
        });
        showToast(`${step.title} marked as Completed`);
      }
      commitStepChange(step);
    };

    const actionHtml = (step.actionGuide || [])
      .map(
        (g, i) => `
      <div class="ai">
        <div class="an">${i + 1}</div>
        <div>${S.escapeHtml(g)}</div>
      </div>
    `
      )
      .join("");

    const templates = step.copyTemplates || [];
    const templatesHtml = templates
      .map(
        (tpl, i) => `
      <div class="tb">
        <div class="th">
          <span class="tt">${S.escapeHtml(tpl.label)}</span>
          <button type="button" class="cpb" data-copy-idx="${i}">Copy Message</button>
        </div>
        <div class="tx">${S.escapeHtml(tpl.content)}</div>
      </div>
    `
      )
      .join("");

    const checkHtml = (step.checklist || [])
      .map(
        (chk) => `
      <div class="cr cr-compact">
        <input type="checkbox" class="cb" ${chk.done ? "checked" : ""} data-chk-id="${S.escapeHtml(chk.id)}">
        <label class="cl ${chk.done ? "ck" : ""}">${S.escapeHtml(chk.text)}</label>
      </div>
    `
      )
      .join("");

    const linksHtml = (step.links || [])
      .map(
        (l) => `
      <a href="${S.escapeHtml(S.sanitizeUrl(l.url))}" target="_blank" rel="noopener noreferrer" class="ref-link">↗ ${S.escapeHtml(l.label)}</a>
    `
      )
      .join("");

    body.innerHTML = `
      <div>
        <span class="modal-eyebrow">${S.escapeHtml(step.week)}</span>
        <h2 class="modal-heading">${S.escapeHtml(step.title)}</h2>
      </div>

      <div class="rc2">
        <strong>Business Context &amp; Rationale</strong>
        ${S.escapeHtml(step.humanRationale)}
      </div>

      <div class="sb">
        <h3>Operational Implementation Guide</h3>
        <div class="as">${actionHtml}</div>
      </div>

      ${
        templatesHtml
          ? `
      <div class="sb">
        <h3>Client Communication Templates</h3>
        ${templatesHtml}
      </div>`
          : ""
      }

      ${
        step.claudeInstructions
          ? `
      <div class="sb">
        <h3>AI Optimization Directives (Claude)</h3>
        <div class="pb">
          <strong>Operating Instructions</strong>
          ${S.escapeHtml(step.claudeInstructions)}
        </div>
      </div>`
          : ""
      }

      <div class="sb">
        <h3>Verification Checklist</h3>
        <div class="dc">${checkHtml}</div>
      </div>

      ${
        linksHtml
          ? `
      <div class="sb">
        <h3>Reference Documents &amp; Links</h3>
        <div>${linksHtml}</div>
      </div>`
          : ""
      }
    `;

    body.querySelectorAll(".cpb").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.getAttribute("data-copy-idx"));
        const tpl = templates[idx];
        if (!tpl || !navigator.clipboard) return;
        navigator.clipboard
          .writeText(tpl.content)
          .then(() => showToast("Message copied to clipboard"))
          .catch(() => showToast("Clipboard permission denied"));
      });
    });

    body.querySelectorAll("[data-chk-id]").forEach((cb) => {
      cb.addEventListener("change", (e) => {
        const chkId = cb.getAttribute("data-chk-id");
        const chk = (step.checklist || []).find((c) => c.id === chkId);
        if (!chk) return;
        chk.done = e.target.checked;
        checkAutoComplete(step);
        commitStepChange(step);
      });
    });

    mo.classList.add("open");
  }

  function closeModal() {
    document.getElementById("modal").classList.remove("open");
    appState.selectedStepId = null;
  }

  function switchTab(t) {
    appState.activeTab = t;
    document.querySelectorAll(".seg button").forEach((b) => {
      const isMatch = b.getAttribute("data-tab") === t;
      b.classList.toggle("on", isMatch);
      if (isMatch && typeof b.scrollIntoView === "function") {
        b.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
      }
    });
    document.querySelectorAll(".tab").forEach((s) => s.classList.remove("show"));
    const target = document.getElementById(`v-${t}`);
    if (target) target.classList.add("show");
    updateAll();
  }

  function replayBrief() {
    const h = document.getElementById("briefHero");
    if (!h) return;
    h.querySelectorAll(".sl").forEach((l) => {
      l.style.animation = "none";
      void l.offsetHeight;
      l.style.animation = "";
    });
    showToast("Briefing replayed");
  }

  async function handleImportJson(file) {
    if (!file) return;
    if (file.size > MAX_IMPORT_BYTES) {
      alert("Import rejected: JSON file exceeds 512 KB safety limit.");
      return;
    }
    try {
      const text = await file.text();
      const imported = JSON.parse(text);
      if (!Array.isArray(imported)) {
        alert("Invalid file format: expected a JSON array.");
        return;
      }

      const importMap = new Map();
      imported.forEach((item) => {
        if (item && typeof item.id === "string") {
          importMap.set(item.id, item);
        }
      });

      const changedIds = [];
      appState.steps.forEach((step) => {
        const src = importMap.get(step.id);
        if (!src) return;
        let changed = false;

        if (typeof src.status === "string" && S.ALLOWED_STATUSES.has(src.status) && src.status !== step.status) {
          step.status = src.status;
          changed = true;
        }
        if (Array.isArray(src.checklist)) {
          const chkMap = new Map();
          src.checklist.forEach((c) => {
            if (c && typeof c.id === "string" && typeof c.done === "boolean") {
              chkMap.set(c.id, c.done);
            }
          });
          step.checklist.forEach((c) => {
            if (chkMap.has(c.id) && chkMap.get(c.id) !== c.done) {
              c.done = chkMap.get(c.id);
              changed = true;
            }
          });
        }

        if (changed) changedIds.push(step.id);
      });

      persistClientStatusCache();
      persistOpsCache();
      updateAll();

      for (const id of changedIds) {
        await pushStepToSupabase(id);
      }
      showToast(changedIds.length ? `Imported & synced ${changedIds.length} milestones` : "No changes in imported file");
    } catch (_) {
      alert("Invalid JSON file format");
    }
  }

  function bindUiEvents() {
    document.getElementById("brandHomeBtn").addEventListener("click", () => switchTab("home"));
    document.getElementById("viewStagesBtn").addEventListener("click", () => S.scrollToSelector("#roadmap", true));
    document.getElementById("replayBriefBtn").addEventListener("click", replayBrief);

    S.renderFilterPills("filterPills", appState.filterDeliverable, (id) => {
      appState.filterDeliverable = id;
      renderRoadmap(S.calculateMetrics(appState.steps));
    });

    document.getElementById("mClose").addEventListener("click", closeModal);
    document.getElementById("modal").addEventListener("click", (e) => {
      if (e.target.id === "modal") closeModal();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeModal();
    });

    document.querySelectorAll(".seg button").forEach((b) => {
      b.addEventListener("click", () => switchTab(b.getAttribute("data-tab")));
    });

    document.getElementById("nextBtn").addEventListener("click", () => {
      const n = appState.steps.find((s) => s.status !== "completed");
      if (n) openModal(n.id);
      else showToast("All deliverables completed");
    });

    document.getElementById("expBtn").addEventListener("click", () => {
      const compact = appState.steps.map((s) => ({
        id: s.id,
        status: s.status,
        checklist: s.checklist.map((c) => ({ id: c.id, done: c.done }))
      }));
      const blob = new Blob([JSON.stringify(compact, null, 2)], { type: "application/json" });
      const u = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = u;
      a.download = `Panel_Tech_Operations_Progress_${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(u);
      showToast("Progress exported to JSON");
    });

    const fileInput = document.getElementById("impFile");
    document.getElementById("impBtn").addEventListener("click", () => fileInput.click());
    fileInput.addEventListener("change", (e) => {
      const file = e.target.files && e.target.files[0];
      handleImportJson(file);
      fileInput.value = "";
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    bindUiEvents();
    loadLocalOpsCache();
    updateAll();
    initSyncLayers();
    fetchSupabaseLiveState();
    fetchInternalExtras();
  });
})();
