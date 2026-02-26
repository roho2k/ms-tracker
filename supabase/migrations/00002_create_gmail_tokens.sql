-- Gmail tokens table — stores encrypted OAuth tokens per user
-- Only accessible server-side via service role key
create table public.gmail_tokens (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  access_token text not null,
  refresh_token text,
  token_expires_at timestamptz,
  scopes text,
  created_at timestamptz default now() not null,
  updated_at timestamptz default now() not null,

  constraint gmail_tokens_user_id_key unique (user_id)
);

-- Enable RLS but create NO policies — blocks all client access
alter table public.gmail_tokens enable row level security;

-- Auto-update updated_at
create trigger on_gmail_tokens_updated
  before update on public.gmail_tokens
  for each row execute function public.handle_updated_at();
