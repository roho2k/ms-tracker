-- Parsed records table — structured data extracted from emails, displayed in grid
create table public.parsed_records (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  scraped_email_id uuid not null references public.scraped_emails(id) on delete cascade,
  scrape_job_id uuid not null references public.scrape_jobs(id) on delete cascade,
  order_id text,
  order_date date,
  amount numeric(12, 2),
  currency text default 'USD',
  status text,
  vendor text,
  tracking_number text,
  description text,
  custom_fields jsonb default '{}',
  confidence_score numeric(3, 2),
  is_manually_edited boolean default false,
  created_at timestamptz default now() not null,
  updated_at timestamptz default now() not null
);

-- Enable RLS
alter table public.parsed_records enable row level security;

create policy "Users can view own parsed records"
  on public.parsed_records for select
  using (auth.uid() = user_id);

create policy "Users can create own parsed records"
  on public.parsed_records for insert
  with check (auth.uid() = user_id);

create policy "Users can update own parsed records"
  on public.parsed_records for update
  using (auth.uid() = user_id);

create policy "Users can delete own parsed records"
  on public.parsed_records for delete
  using (auth.uid() = user_id);

-- Auto-update updated_at
create trigger on_parsed_records_updated
  before update on public.parsed_records
  for each row execute function public.handle_updated_at();
