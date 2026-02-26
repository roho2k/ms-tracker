# MS Tracker

## Overview
Multi-user web app that connects to Gmail, scrapes emails via configurable filter rules, parses structured data, and displays it in an editable spreadsheet UI.

## Tech Stack
- **Framework:** Next.js 16 (App Router, TypeScript, Tailwind CSS v4)
- **Database/Auth:** Supabase (PostgreSQL, Google OAuth, RLS, Realtime)
- **Gmail:** googleapis npm package (Gmail API v1)
- **Data Grid:** AG Grid Community v35
- **UI Components:** shadcn/ui (new-york-v4)
- **Data Fetching:** TanStack Query
- **Forms:** React Hook Form + Zod

## Key Commands
- `npm run dev` — start dev server
- `npx next build` — production build
- Supabase migrations are in `supabase/migrations/` (apply manually via Supabase dashboard or CLI)

## Architecture Notes
- Dashboard routes use `force-dynamic` (auth required, no static generation)
- Gmail tokens are encrypted with AES-256-GCM before storage
- Scrape pipeline runs asynchronously after returning 202 to client
- Realtime subscriptions on `scrape_jobs` (progress) and `parsed_records` (live row append)
- Service role client used for scrape job updates so Realtime broadcasts work through RLS
- Database types require `Relationships: []` on every table (Supabase JS v2.97 requirement)
