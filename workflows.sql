-- Apply after polls.sql on staging
begin;
create table if not exists am_web.form_window(slot boolean primary key,stamp timestamptz not null,n int not null);
alter table am_web.form_window enable row level security;
revoke all on am_web.form_window from public,anon,authenticated;
create table if not exists am_web.answers(
 id uuid primary key default gen_random_uuid(), page text not null, team text not null check(team in ('quality','reception','hr')),
 title text not null, fields jsonb not null, made timestamptz not null default now(),
 state text not null default 'new' check(state in ('new','review','closed')), expires timestamptz not null);
create index if not exists answers_team_time on am_web.answers(team,made desc);
create table if not exists am_web.alerts(
 id bigint generated always as identity primary key, category text not null, team text not null,
 made timestamptz not null default now());
create table if not exists am_web.marks(
 employee uuid not null, alert bigint references am_web.alerts on delete cascade,
 archived boolean not null, primary key(employee,alert));
alter table am_web.answers enable row level security;
alter table am_web.alerts enable row level security;
alter table am_web.marks enable row level security;
revoke all on am_web.answers,am_web.alerts,am_web.marks from public,anon,authenticated;
create or replace function am_web.notify_staff() returns trigger language plpgsql security definer set search_path='' as $$
begin
 if tg_table_name='requests' then insert into am_web.alerts(category,team) values(new.kind,'requests');
 elsif tg_table_name='answers' then insert into am_web.alerts(category,team) values('form',new.team);
 elsif tg_table_name='editions' then if new.state='review' then insert into am_web.alerts(category,team) values('approval','manager');end if;
 elsif tg_table_name='staff' then insert into am_web.alerts(category,team) values('permissions','manager');
 end if;
 return new;
end $$;
revoke all on function am_web.notify_staff() from public,anon,authenticated;
drop trigger if exists am_new_request on am_web.requests;
create trigger am_new_request after insert on am_web.requests for each row execute function am_web.notify_staff();
drop trigger if exists am_new_answer on am_web.answers;
create trigger am_new_answer after insert on am_web.answers for each row execute function am_web.notify_staff();
drop trigger if exists am_review_notice on am_web.editions;
create trigger am_review_notice after insert on am_web.editions for each row execute function am_web.notify_staff();
drop trigger if exists am_role_notice on am_web.staff;
create trigger am_role_notice after insert or update on am_web.staff for each row execute function am_web.notify_staff();

create or replace function public.am_alerts(p_action text default 'list',p_id bigint default null,p_archive boolean default false,p_offset int default 0)
returns jsonb language plpgsql security definer set search_path='' as $$
declare r text:=am_web.staff_role(); u uuid:=auth.uid();
begin
 if p_action in ('read','all','archive','restore','unread') then
  insert into am_web.marks(employee,alert,archived)
  select u,a.id,p_action='archive' from am_web.alerts a where (a.id=p_id or p_action='all')
  and (r='manager' or r=a.team or (a.team='requests' and am_web.allowed_kind(r,a.category)))
  and p_action<>'unread'
  on conflict(employee,alert) do update set archived=excluded.archived where p_action<>'all';
  if p_action='unread' then delete from am_web.marks where employee=u and alert=p_id;end if;
 end if;
 return (select coalesce(jsonb_agg(s order by s.id desc),'[]'::jsonb) from
 (select a.id,a.made,a.category,m.alert is not null as seen from am_web.alerts a left join am_web.marks m on a.id=m.alert and m.employee=u
 where (r='manager' or r=a.team or (a.team='requests' and am_web.allowed_kind(r,a.category)))
 and coalesce(m.archived,false)=p_archive order by a.id desc limit 30 offset greatest(0,p_offset)) s);
end $$;

create or replace function public.am_send_form(p_page text,p_schema jsonb,p_values jsonb,p_consent boolean)
returns boolean language plpgsql security definer set search_path='' as $$
declare f jsonb:=public.am_live(p_page)->'form'; q jsonb; t text; v text; i int:=0; cnt int;
 a jsonb:='[]'; prior text:=''; stamp_now timestamptz:=date_trunc('minute',clock_timestamp());
begin
 if p_consent is not true or not coalesce((select intake_enabled from am_web.settings where id),false)
 or f is null or f is distinct from p_schema or f->>'active' is distinct from 'true'
 or jsonb_typeof(f->'items') is distinct from 'array' or jsonb_typeof(p_values) is distinct from 'array'
 or jsonb_array_length(f->'items') not between 1 and 15 or jsonb_array_length(f->'items')<>jsonb_array_length(p_values)
 or octet_length(p_values::text)>10000 or length(trim(coalesce(f->>'title',''))) not between 2 and 100
 then raise exception 'AM_INVALID_REQUEST';end if;
 for q in select value from jsonb_array_elements(f->'items') loop
  t:=q->>'type';v:=p_values->>i;
  if jsonb_typeof(p_values->i) is distinct from 'string' or length(trim(coalesce(q->>'label',''))) not between 1 and 100
   or coalesce(t,'') not in ('text','textarea','number','tel','email','date','time','select','radio','checkbox') then raise exception 'AM_INVALID_REQUEST';end if;
  if coalesce(q->>'when','')<>'' and prior<>q->>'when' then
   if v<>'' then raise exception 'AM_INVALID_REQUEST';end if;
  elsif (q->>'required'='true' and trim(v)='') or length(v)>(case when t='textarea' then 800 else 160 end)
  or (v<>'' and case t
   when 'tel' then v!~ '^[+]?[0-9]{7,15}$'
   when 'email' then v!~ '^[^[:space:]@]+@[^[:space:]@]+[.][^[:space:]@]+$'
   when 'number' then v!~ '^-?[0-9]{1,12}([.][0-9]{1,4})?$'
   when 'date' then v!~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}$' or not isfinite(v::date)
   when 'time' then v!~ '^([01][0-9]|2[0-3]):[0-5][0-9]$'
   when 'checkbox' then v<>'نعم'
   when 'select' then not (v=any(string_to_array(coalesce(q->>'options',''),'|')))
   when 'radio' then not (v=any(string_to_array(coalesce(q->>'options',''),'|')))
   else false end) then raise exception 'AM_INVALID_REQUEST';end if;
  if v<>'' then a:=a||jsonb_build_array(jsonb_build_object('label',q->>'label','value',v));end if;
  prior:=v;i:=i+1;
 end loop;
 if a='[]'::jsonb then raise exception 'AM_INVALID_REQUEST';end if;
 insert into am_web.form_window as w values(false,stamp_now,1) on conflict(slot) do update
 set stamp=greatest(w.stamp,stamp_now),n=case when w.stamp<stamp_now then 1 else w.n+1 end returning w.n into cnt;
 if cnt>30 then raise exception 'AM_RATE_LIMIT';end if;
 insert into am_web.answers(page,team,title,fields,expires) values(p_page,f->>'team',f->>'title',a,now()+interval '30 days');
 return true;
end $$;
create or replace function public.am_answers(p_id uuid default null,p_state text default null,p_offset int default 0)
returns jsonb language plpgsql security definer set search_path='' as $$
declare r text:=am_web.staff_role();
begin
 if r not in ('manager','quality','hr','reception') then raise exception 'AM_NOT_ALLOWED';end if;
 if p_id is not null then
  update am_web.answers set state=p_state where id=p_id and expires>now() and (r='manager' or team=r);
  if not found then raise exception 'AM_NOT_ALLOWED';end if;
  insert into am_web.audit(actor,action,entity_id,after_value) values(auth.uid(),'form_status',p_id::text,p_state);
 end if;
 return (select coalesce(jsonb_agg(s order by s.made desc),'[]'::jsonb) from
 (select * from am_web.answers where expires>now() and (r='manager' or team=r) order by made desc,id limit 25 offset greatest(p_offset,0)) s);
end $$;
create or replace function am_web.expire_inbox() returns void language sql security definer set search_path='' as $$
 delete from am_web.answers where expires<=now();
 delete from am_web.alerts where made<now()-interval '90 days';
$$;
revoke all on function am_web.expire_inbox(),public.am_answers(uuid,text,int),public.am_send_form(text,jsonb,jsonb,boolean),public.am_alerts(text,bigint,boolean,int) from public,anon,authenticated;
grant execute on function public.am_answers(uuid,text,int),public.am_alerts(text,bigint,boolean,int) to authenticated;
grant execute on function public.am_send_form(text,jsonb,jsonb,boolean) to authenticated,anon;
create table if not exists am_web.connections(
 provider text primary key, decision text not null check(decision in ('pending','approved','blocked')),
 owner_id uuid not null, changed timestamptz not null default now());
alter table am_web.connections enable row level security;
revoke all on am_web.connections from public,anon,authenticated;
create or replace function public.am_integrations(p_provider text default null,p_decision text default null)
returns jsonb language plpgsql security definer set search_path='' as $$
begin
 if am_web.staff_role()<>'manager' then raise exception 'AM_NOT_ALLOWED';end if;
 if p_provider is not null then
  if p_provider not in ('supabase','github','whatsapp','sms','email','smtp','maps','analytics','search','gtm','meta','snapchat') then raise exception 'AM_INVALID_REQUEST';end if;
  insert into am_web.connections values(p_provider,p_decision,auth.uid(),now())
  on conflict(provider) do update set decision=excluded.decision,owner_id=excluded.owner_id,changed=excluded.changed;
  insert into am_web.audit(actor,action,entity_id,after_value) values(auth.uid(),'integration_review',p_provider,p_decision);
 end if;
 return (select coalesce(jsonb_agg(c),'[]'::jsonb) from am_web.connections c);
end $$;
revoke all on function public.am_integrations(text,text) from public,anon,authenticated;
grant execute on function public.am_integrations(text,text) to authenticated;
create or replace function am_web.check_form() returns trigger language plpgsql set search_path='' as $$
declare f jsonb:=new.doc->'form'; q jsonb; i int:=0;
begin
 if new.state not in ('publish','review') or f is null then return new;end if;
 if jsonb_typeof(f) is distinct from 'object' or jsonb_typeof(f->'active') is distinct from 'boolean'
 or jsonb_typeof(f->'items') is distinct from 'array' or coalesce(f->>'team','') not in ('hr','reception','quality')
 or length(trim(coalesce(f->>'title',''))) not between 2 and 100 or jsonb_array_length(f->'items')>15
 or (f->>'active'='true' and jsonb_array_length(f->'items')=0) then raise exception 'AM_INVALID_REQUEST';end if;
 for q in select value from jsonb_array_elements(f->'items') loop
  if jsonb_typeof(q->'label') is distinct from 'string' or length(trim(q->>'label')) not between 1 and 100
   or jsonb_typeof(q->'required') is distinct from 'boolean'
   or coalesce(q->>'type','') not in ('text','textarea','number','tel','email','date','time','select','radio','checkbox')
   or (q->>'type' in ('radio','select') and length(trim(both ' |' from coalesce(q->>'options',''))) not between 1 and 500)
   or (i=0 and coalesce(q->>'when','')<>'') then raise exception 'AM_INVALID_REQUEST';end if;
  i:=i+1;
 end loop;
 return new;
end $$;
revoke all on function am_web.check_form() from public,anon,authenticated;
drop trigger if exists am_validate_form on am_web.editions;
create trigger am_validate_form before insert on am_web.editions for each row execute function am_web.check_form();
commit;
