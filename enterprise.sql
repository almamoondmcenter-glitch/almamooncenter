-- Apply after the original am_web setup and cms-upgrade. Staging first.
begin;
create table if not exists am_web.editions (
 page text references am_web.content_pages(page_key), rev int not null,
 doc jsonb not null, state text not null check(state in ('draft','review','publish','withdraw')),
 author uuid, made timestamptz not null default now(), starts timestamptz not null, ends timestamptz,
 primary key(page,rev), check(ends is null or ends>starts));
alter table am_web.editions enable row level security;
revoke all on am_web.editions from public,anon,authenticated;
create or replace function public.am_live(p_page text) returns jsonb language sql stable security definer set search_path='' as $$
 select case when state='publish' and (ends is null or ends>now()) then doc end
 from am_web.editions where page=p_page and state in ('publish','withdraw') and starts<=now()
 order by rev desc limit 1
$$;
create or replace function public.am_versions(p_page text,p_rev int default null,p_offset int default 0) returns jsonb language plpgsql stable security definer set search_path='' as $$
begin
 if am_web.staff_role() not in ('manager','content') then raise exception 'AM_NOT_ALLOWED';end if;
 if p_rev is not null then return (select doc from am_web.editions where page=p_page and rev=p_rev);end if;
 return (select coalesce(jsonb_agg(t),'[]'::jsonb) from (select rev,state,made,starts,ends from am_web.editions where page=p_page order by rev desc limit 20 offset greatest(p_offset,0)) t);
end$$;
create or replace function public.am_save(p_page text,p_base int,p_doc jsonb,p_state text,p_start timestamptz default null,p_end timestamptz default null) returns int language plpgsql security definer set search_path='' as $$
declare r text:=am_web.staff_role(); n int; b jsonb;
begin
 if r not in ('manager','content') or (r<>'manager' and p_state not in ('draft','review')) then raise exception 'AM_NOT_ALLOWED';end if;
 perform 1 from am_web.content_pages where page_key=p_page and page_key not in ('admin','editor','control','404') for update;
 if not found then raise exception 'AM_INVALID_REQUEST';end if;
 select coalesce(max(rev),0) into n from am_web.editions where page=p_page;
 if n is distinct from p_base then raise exception 'AM_CONFLICT';end if;
 if jsonb_typeof(p_doc) is distinct from 'object' or octet_length(p_doc::text)>150000 or jsonb_typeof(p_doc->'blocks') is distinct from 'array'
 or jsonb_array_length(p_doc->'blocks')>60 or jsonb_typeof(p_doc->'edits') is distinct from 'object' or length(p_doc->>'title')>150 or length(p_doc->>'description')>350 then raise exception 'AM_INVALID_REQUEST';end if;
 for b in select value from jsonb_array_elements(p_doc->'blocks') loop
 if jsonb_typeof(b) is distinct from 'object' or coalesce(b->>'type','') not in ('card','faq','banner','link') or length(b->>'text')>12000 or length(b->>'heading')>200 or coalesce(b->>'image','') !~ '^([A-Za-z0-9_-]+\.(webp|png|jpg|jpeg))?$' or coalesce(b->>'link','') !~ '^([A-Za-z0-9_-]+\.html)?$' then raise exception 'AM_INVALID_REQUEST';end if;
 end loop;
 if exists(select 1 from jsonb_each(p_doc->'edits') where key !~ '^[0-9]{1,6}$' or jsonb_typeof(value) <> 'string' or length(value::text)>15000) then raise exception 'AM_INVALID_REQUEST';end if;
 insert into am_web.editions values(p_page,n+1,p_doc,p_state,auth.uid(),now(),case when p_state='publish' then coalesce(p_start,now()) else now() end,case when p_state='publish' then p_end end);
 insert into am_web.audit(actor,action,entity_id,after_value) values(auth.uid(),'edition_'||p_state,p_page,(n+1)::text);
 return n+1;
end$$;
create or replace function public.am_management(p_mode text,p_user uuid default null,p_role text default null,p_active boolean default null,p_offset int default 0) returns jsonb language plpgsql security definer set search_path='' as $$
begin
 if am_web.staff_role()<>'manager' then raise exception 'AM_NOT_ALLOWED';end if;
 if p_mode='staff' then return (select coalesce(jsonb_agg(t),'[]'::jsonb) from (select s.user_id,u.email,s.role,s.active from am_web.staff s join auth.users u on u.id=s.user_id order by u.email limit 40 offset greatest(0,p_offset)) t);
 elsif p_mode='audit' then return (select coalesce(jsonb_agg(t),'[]'::jsonb) from (select happened_at,action,actor,entity_id from am_web.audit order by id desc limit 40 offset greatest(0,p_offset)) t);
 elsif p_mode='assign' then
 if p_user=auth.uid() or not exists(select 1 from auth.users where id=p_user and email_confirmed_at is not null and deleted_at is null) or p_role not in ('reception','content','quality','hr','reports') or exists(select 1 from am_web.staff where user_id=p_user and role='manager') then raise exception 'AM_NOT_ALLOWED';end if;
 insert into am_web.staff(user_id,role,active) values(p_user,p_role,p_active) on conflict(user_id) do update set role=excluded.role,active=excluded.active where am_web.staff.role<>'manager';
 if not found then raise exception 'AM_NOT_ALLOWED';end if;
 insert into am_web.audit(actor,action,entity_id,after_value) values(auth.uid(),'staff_change',p_user::text,p_role||':'||p_active::text);return 'true'::jsonb;
 end if;raise exception 'AM_INVALID_REQUEST';
end$$;
revoke all on function public.am_live(text),public.am_versions(text,int,int),public.am_save(text,int,jsonb,text,timestamptz,timestamptz),public.am_management(text,uuid,text,boolean,int) from public,anon,authenticated;
grant execute on function public.am_live(text) to anon,authenticated;
grant execute on function public.am_versions(text,int,int),public.am_save(text,int,jsonb,text,timestamptz,timestamptz),public.am_management(text,uuid,text,boolean,int) to authenticated;
notify pgrst,'reload schema';
commit;
