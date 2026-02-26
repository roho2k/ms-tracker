-- Scrape jobs table — tracks each scrape execution
create table public.scrape_jobs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  filter_rule_id uuid not null references public.filter_rules(id) on delete cascade,
  status text not null default 'pending' check (status in ('pending', 'running', 'completed', 'failed')),
  total_messages integer not null default 0,
  processed_messages integer not null default 0,
  error_message text,
  started_at timestamptz,
  completed_at timestamptz,
  created_at timestamptz default now() not null,
  updated_at timestamptz default now() not null
);

-- Enable RLS
alter table public.scrape_jobs enable row level security;

create policy "Users can view own scrape jobs"
  on public.scrape_jobs for select
  using (auth.uid() = user_id);

create policy "Users can create own scrape jobs"
  on public.scrape_jobs for insert
  with check (auth.uid() = user_id);

create policy "Users can update own scrape jobs"
  on public.scrape_jobs for update
  using (auth.uid() = user_id);

-- Auto-update updated_at
create trigger on_scrape_jobs_updated
  before update on public.scrape_jobs
  for each row execute function public.handle_updated_at();
