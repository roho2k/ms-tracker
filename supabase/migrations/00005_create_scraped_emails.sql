-- Scraped emails table — raw email data
create table public.scraped_emails (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  scrape_job_id uuid not null references public.scrape_jobs(id) on delete cascade,
  gmail_message_id text not null,
  thread_id text,
  subject text,
  sender text,
  recipient text,
  date timestamptz,
  body_text text,
  body_html text,
  labels text[] default '{}',
  raw_headers jsonb,
  created_at timestamptz default now() not null,

  constraint scraped_emails_user_message_key unique (user_id, gmail_message_id)
);

-- Enable RLS
alter table public.scraped_emails enable row level security;

create policy "Users can view own scraped emails"
  on public.scraped_emails for select
  using (auth.uid() = user_id);

create policy "Users can create own scraped emails"
  on public.scraped_emails for insert
  with check (auth.uid() = user_id);
