# Find Your Students

A two-sided marketplace connecting Lyon hospitality businesses with hospitality-school students for short-notice paid shifts ("missions").

## Design concept

The visual language borrows from a restaurant's own kitchen: missions are shown as **order tickets on a rail** — the same object a busy kitchen already understands. Urgency is shown the way a kitchen shows a rushed order: a stamped corner tag that gets hotter in color the less notice there is.

- **Ink** `#1B1F1D` — backgrounds, headers, primary text
- **Ticket cream** `#F7F1E3` — card surfaces (mimics order-chit paper)
- **Standard sage** `#5C7A5E` — standard-tier tag
- **Soon amber** `#D99A3D` — soon-tier tag
- **Urgent ember** `#C6482B` — urgent/critical-tier tag
- **Charcoal** `#2A2E2B` — body text on cream

Type: **Oswald** (condensed, kitchen-signage character) for headings, **Inter** for body copy, **IBM Plex Mono** for pay figures, times, and ticket numbers — so a mission's numbers read like a receipt.

Signature element: the **mission ticket card** — a perforated-edge card with a rotated corner stamp for urgency tier, used consistently on the browse page, dashboards, and mission detail page.

## Stack

- **Next.js 14** (App Router, JavaScript) — one codebase for frontend + API routes, deploys free on Vercel.
- **Supabase** — Postgres database, auth (business/student accounts), file storage (profile photos).
- **Stripe Connect (Express accounts)** — businesses pay through the platform; the platform automatically splits off its commission and pays the student's connected account out of each mission payment.

## Setup

1. `npm install`
2. Create a Supabase project → run `supabase/schema.sql` in the SQL editor.
3. Create a Stripe account → enable Connect (Express) in test mode.
4. Copy `.env.local.example` to `.env.local` and fill in your keys.
5. `npm run dev` → open http://localhost:3000

## What's included in this MVP scaffold

- Landing page with separate business/student paths
- Signup/login (Supabase auth) for both user types
- Business dashboard: post a mission (with live urgency/pay preview), view accepted missions
- Student dashboard: browse open missions (filter by role/pay/urgency), view accepted missions & earnings
- Mission detail page with first-come-first-served accept (race-condition-safe via a Postgres transaction)
- Stripe Connect onboarding for students, payment + automatic commission split for businesses
- Ratings (stored, simple average shown on profile)
- Database schema for everything above, plus an admin view for commission tracking

## Deliberately left out of v1 (see conversation for why)

- Apply-and-approve alternate flow (v1 is first-come-first-served only)
- Push notifications (v1 uses email)
- In-app chat
- Full admin UI (v1 has the data model + a simple read-only admin page; disputes are handled manually by you)
