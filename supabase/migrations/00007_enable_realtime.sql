-- Enable Realtime for scrape_jobs and parsed_records
alter publication supabase_realtime add table public.scrape_jobs;
alter publication supabase_realtime add table public.parsed_records;
