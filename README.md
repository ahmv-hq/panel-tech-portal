# Panel Tech International LLC · Project Portal & Operations Tracker

Built and delivered by **Tadbeer Transformations**.

A dual-dashboard project management platform engineered to Apple Human Interface Guidelines (Light Mode Monochrome, SF Pro & Poppins typography, frosted glass materials).

---

## Cloudflare Pages Routes

* **Client Progress Portal**: `/`, `/client`, or `/portal` ([`index.html`](./index.html))
  * Read-only executive progress overview, activity rings, delivery velocity curve, and deliverable modal.
  * **Zero Data Overflow**: Client portal reads exclusively from `public.client_safe_milestones` and never contains internal prompts, rationales, commercials, or checklists.
* **Internal Operations Tracker**: `/internal`, `/tracker`, or `/ops` ([`internal.html`](./internal.html))
  * Protected by **Supabase Auth + `agency_members` RLS**. Unauthenticated visitors receive only the sign-in screen; internal instructions, client templates, guardrails, commercials, and checklists are loaded from Supabase only after operator authentication.

---

## 4-Layer Live Synchronization

1. **Local `BroadcastChannel`**: Instantaneous `0ms` cross-tab state reflection on the same browser (client portal receives status-only sync on `panel_tech_a1_sync`; authenticated tracker syncs full checklist updates on `panel_tech_ops_sync`).
2. **Supabase Realtime**: Authenticated operators subscribe to `postgres_changes` on `public.project_milestones`; updates also send a lightweight notification on `portal_public_sync`, triggering the client portal to re-fetch `public.client_safe_milestones`.
3. **Focus & Visibility Auto-Revalidation**: Immediate sync when returning to a tab or waking a device.
4. **Resilient 20s Polling Heartbeat**: Fallback reconciliation against Supabase.

---

## Database & Security Setup (Supabase)

1. Configure your Supabase project URL and **anon** key in [`config.js`](./config.js).
2. Run [`schema_and_seed.sql`](./schema_and_seed.sql) in the Supabase SQL Editor. This:
   * Enables strict RLS on `project_milestones`, `project_guardrails`, `project_meta`, and `agency_members`.
   * Revokes all `anon` privileges on internal tables and restricts `authenticated` writes to column-level `UPDATE (status, checklist, updated_at)` gated by `public.is_agency_member()`.
   * Enforces checklist text/ID immutability and server timestamps via `enforce_milestone_update_integrity()`.
   * Exposes only sanitized client columns via `public.client_safe_milestones`.
3. In **Supabase Dashboard → Authentication → Providers → Email**, disable **"Allow new users to sign up"** so uninvited accounts cannot register.
4. Create `operation@tadbeertt.com` in **Supabase Dashboard → Authentication → Users** (with your chosen password and **Auto Confirm User** enabled), then enroll them in `public.agency_members`:
   ```sql
   INSERT INTO public.agency_members (user_id, email, role)
   SELECT id, email, 'admin'
   FROM auth.users
   WHERE lower(email) = 'operation@tadbeertt.com'
   ON CONFLICT (user_id) DO NOTHING;
   ```

---

## Security Controls

* Strict `Content-Security-Policy` (no `'unsafe-inline'` in `script-src` or `style-src`), `Strict-Transport-Security`, `X-Frame-Options`, `X-Content-Type-Options`, and `Permissions-Policy` in [`_headers`](./_headers).
* `noindex, nofollow` and `Cache-Control: no-store` on internal tracker routes.
* Pinned `@supabase/supabase-js@2.120.0` CDN asset with Subresource Integrity (`sha384`) hash.
* HTML escaping and URL/status/JSON-import validation across all dynamic DOM rendering.
* [`_routes.json`](./_routes.json) + [`functions/_middleware.js`](./functions/_middleware.js) block public HTTP access to `schema_and_seed.sql`, `README.md`, and `/tests/*`.

---
*Developed with excellence by Tadbeer Transformations.*
