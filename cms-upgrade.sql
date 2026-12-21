begin;
create table if not exists public.am_cms_entries (
 id uuid primary key default gen_random_uuid(), page text not null check(page ~ '^[a-zA-Z0-9_-]{1,120}$'),
 category text not null check(char_length(category) between 1 and 80), title text not null check(char_length(title) between 1 and 200),
 body text not null default '' check(char_length(body)<=12000), image text not null default '' check(image='' or image ~ '^[a-zA-Z0-9_-]+\.(webp|png|jpg|jpeg|svg)$'),
 position integer not null default 0, published boolean not null default false, updated_at timestamptz not null default now()
);
alter table public.am_cms_entries enable row level security;
revoke all on public.am_cms_entries from anon, authenticated;
grant select on public.am_cms_entries to anon, authenticated;
grant insert,update,delete on public.am_cms_entries to authenticated;
create or replace function public.am_cms_can_edit() returns boolean language plpgsql stable security definer set search_path = '' as $$
declare s jsonb; begin
 if coalesce(auth.jwt()->>'aal','') <> 'aal2' then return false; end if;
 s := to_jsonb(public.am_web_admin_session());
 return coalesce(s->>'role' in ('manager','content'),false);
exception when others then return false; end; $$;
revoke all on function public.am_cms_can_edit() from public;
grant execute on function public.am_cms_can_edit() to authenticated;
drop policy if exists cms_public on public.am_cms_entries;
create policy cms_public on public.am_cms_entries for select to anon,authenticated using (published);
drop policy if exists cms_staff on public.am_cms_entries;
create policy cms_staff on public.am_cms_entries for all to authenticated using (public.am_cms_can_edit()) with check (public.am_cms_can_edit());
create index if not exists am_cms_page_idx on public.am_cms_entries(page,published,position);
commit;
