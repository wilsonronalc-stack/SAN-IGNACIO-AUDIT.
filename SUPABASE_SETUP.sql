-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- Create a table for audit logs (who did what)
create table if not exists audit_logs (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references auth.users(id) not null,
  action text not null,
  details jsonb,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Create a table for requests (Operations)
create table if not exists requests (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references auth.users(id) not null,
  type text not null, -- e.g., 'accounting', 'logistics', 'hr', 'maintenance'
  data jsonb not null, -- Store the form data here
  status text default 'pending',
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Set up Row Level Security (RLS)
alter table audit_logs enable row level security;
alter table requests enable row level security;

-- Policies for audit_logs
create policy "Users can insert their own audit logs"
on audit_logs for insert
with check (auth.uid() = user_id);

create policy "Users can view their own audit logs"
on audit_logs for select
using (auth.uid() = user_id);

-- Policies for requests
create policy "Users can insert their own requests"
on requests for insert
with check (auth.uid() = user_id);

create policy "Users can view their own requests"
on requests for select
using (auth.uid() = user_id);
