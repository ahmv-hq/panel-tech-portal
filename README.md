# Panel Tech International LLC · Project Portal & Operations Tracker

Built and delivered by **Tadbeer Transformations**.

A dual-dashboard project management platform engineered to Apple Human Interface Guidelines (Light Mode Monochrome, SF Pro & Poppins typography, frosted glass materials).

---

## 🚀 Cloudflare Pages Routes (Post-Deployment)

* **Client Progress Portal**: `/` or `/client` (`index.html`)
  * Pure executive progress overview, activity rings, delivery velocity curve, and deliverable modal.
  * **Zero Data Overflow**: Enforced via PostgreSQL `client_safe_milestones` view. No internal instructions, Claude prompts, or technical checklists exist in the client payload.
* **Internal Operations Tracker**: `/internal` or `/tracker` (`internal.html`)
  * Full agency execution controls, Claude prompt directives, client communication scripts, and 68-item verification checklist.

---

## ⚡ A1-Grade Real-Time Synchronization

The platform utilizes a **4-layer live synchronization engine**:
1. **Local BroadcastChannel**: Instantaneous `0ms` cross-tab state reflection on the same machine.
2. **Supabase PostgreSQL Realtime**: `< 50ms` WebSocket updates broadcast across all devices globally.
3. **Focus & Visibility Auto-Revalidation**: Instant state reconciliation whenever a laptop lid opens or a mobile browser tab is focused.
4. **Resilient 20s Polling Heartbeat**: Fallback reconciliation ensuring reliable operation even behind restrictive enterprise proxies.

---

## 🗄️ Database & Security (Supabase)

* **Project URL**: `https://fzomstfezbdjhzemwxua.supabase.co`
* **Schema**: [`schema_and_seed.sql`](./schema_and_seed.sql)
* **Master Table**: `public.project_milestones` (21 milestones)
* **Client View**: `public.client_safe_milestones` (Whitelist-only public projection)
* **RLS**: Row-Level Security enabled with public read on client view and verified update policies.

---
*Developed with excellence by Tadbeer Transformations.*
