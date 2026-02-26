-- Filter rules table — user-defined email scraping rules
create table public.filter_rules (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  sender_filter text,
  subject_keywords text[] default '{}',
  label_ids text[] default '{}',
  date_from date,
  date_to date,
  has_attachment boolean default false,
  gmail_query_override text,
  is_active boolean default true,
  created_at timestamptz default now() not null,
  updated_at timestamptz default now() not null
);

-- Enable RLS
alter table public.filter_rules enable row level security;

-- Users can CRUD their own rules
create policy "Users can view own rules"
  on public.filter_rules for select
  using (auth.uid() = user_id);

create policy "Users can create own rules"
  on public.filter_rules for insert
  with check (auth.uid() = user_id);

create policy "Users can update own rules"
  on public.filter_rules for update
  using (auth.uid() = user_id);

create policy "Users can delete own rules"
  on public.filter_rules for delete
  using (auth.uid() = user_id);

-- Auto-update updated_at
create trigger on_filter_rules_updated
  before update on public.filter_rules
  for each row execute function public.handle_updated_at();
