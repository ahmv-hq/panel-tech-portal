# Panel Tech International LLC · Project Portal & Operations Tracker

Built and delivered by **Tadbeer Transformations**.

A dual-dashboard project management platform engineered to Apple Human Interface Guidelines (Light Mode Monochrome, SF Pro & Poppins typography, frosted glass materials).

---

## Cloudflare Pages Routes

* **Client Progress Portal**: `/`, `/client`, or `/portal` ([`index.html`](./index.html))
  * Read-only executive progress overview, activity rings, delivery velocity curve, and deliverable modal.
  * **Zero Data Overflow**: Reads exclusively from `public.client_safe_milestones` and contains no internal prompts, rationales, commercials, or checklists.
* **Internal Operations Tracker**: `/internal`, `/tracker`, or `/ops` ([`internal.html`](./internal.html))
  * Full agency execution controls, Claude prompt directives, client communication templates, guardrails monitor, and 68-item verification checklist.

---

## 4-Layer Live Synchronization

1. **Local `BroadcastChannel`**: Instantaneous `0ms` cross-tab state reflection on the same browser (`panel_tech_a1_sync` for client status sync, `panel_tech_ops_sync` for full tracker sync).
2. **Supabase Realtime**: Tracker subscribes to `postgres_changes` on `public.project_milestones` and notifies `portal_public_sync` so the client portal immediately re-fetches `public.client_safe_milestones`.
3. **Focus & Visibility Auto-Revalidation**: Immediate sync when returning to a tab or waking a device.
4. **Resilient 20s Polling Heartbeat**: Fallback reconciliation against Supabase (plus local cache fallback when offline).

---

## Database & Security Setup (Supabase)

1. Configure your Supabase project URL and **anon** key in [`config.js`](./config.js).
2. Run [`schema_and_seed.sql`](./schema_and_seed.sql) in the Supabase SQL Editor. This:
   * Restricts writes on `project_milestones` to column-level `UPDATE (status, checklist, updated_at)` with `CHECK` constraints (disallowing `INSERT`, `DELETE`, and text/HTML overwrites).
   * Enforces checklist item ID/text immutability and server timestamps via `enforce_milestone_update_integrity()`.
   * Exposes sanitized client columns via `public.client_safe_milestones`.

---

## Security Controls

* Strict `Content-Security-Policy` (no `'unsafe-inline'` in `script-src` or `style-src`), `Strict-Transport-Security`, `X-Frame-Options`, `X-Content-Type-Options`, and `Permissions-Policy` in [`_headers`](./_headers).
* `noindex, nofollow` and `Cache-Control: no-store` on internal tracker routes.
* Pinned `@supabase/supabase-js@2.120.0` CDN asset with Subresource Integrity (`sha384`) hash.
* HTML escaping and URL/status/JSON-import validation across all dynamic DOM rendering.
* [`_routes.json`](./_routes.json) + [`functions/_middleware.js`](./functions/_middleware.js) block public HTTP access to `schema_and_seed.sql`, `README.md`, and `/tests/*`.

---
*Developed with excellence by Tadbeer Transformations.*
