-- One-time desktop app login codes. Only the xmm-auth function (service role) can read them.
create table if not exists public.xmm_device_codes (
  code_hash text primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  expires_at timestamptz not null
);
alter table public.xmm_device_codes enable row level security;
revoke all on public.xmm_device_codes from anon, authenticated;
grant select, insert, delete on public.xmm_device_codes to service_role;
