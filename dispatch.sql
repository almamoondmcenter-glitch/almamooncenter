-- Staging only after workflows.sql
begin;
create table if not exists am_web.channels(
 channel text primary key check(channel in ('smtp','webhook')), enabled boolean not null default false);
insert into am_web.channels(channel) values('smtp'),('webhook') on conflict do nothing;
create table if not exists am_web.outbox(
 id uuid primary key default gen_random_uuid(), channel text not null references am_web.channels,
 notice bigint references am_web.alerts on delete cascade, state text not null default 'queued',
 attempts int not null default 0, due timestamptz not null default now(), made timestamptz not null default now(),
 unique(channel,notice));
alter table am_web.channels enable row level security;
alter table am_web.outbox enable row level security;
revoke all on am_web.channels,am_web.outbox from public,anon,authenticated;
create or replace function am_web.queue_notification() returns trigger language plpgsql security definer set search_path='' as $$
begin
 if new.category in ('form','approval','booking','report','complaint','survey','home','careers') then
 insert into am_web.outbox(channel,notice) select channel,new.id from am_web.channels c
 where enabled and (channel='webhook' or exists(select from am_web.connections where provider='smtp' and decision='approved'));
 end if;
 return new;
end $$;
revoke all on function am_web.queue_notification() from public,anon,authenticated;
drop trigger if exists am_dispatch on am_web.alerts;
create trigger am_dispatch after insert on am_web.alerts for each row execute function am_web.queue_notification();
create or replace function public.am_dispatch_status(p_channel text default null,p_mode text default 'list')
returns jsonb language plpgsql security definer set search_path='' as $$
begin
 if am_web.staff_role()<>'manager' then raise exception 'AM_NOT_ALLOWED';end if;
 if p_mode<>'list' then
 if p_mode not in ('enable','disable','test') or coalesce(p_channel,'') not in ('smtp','webhook') then raise exception 'AM_INVALID_REQUEST';end if;
 if p_mode<>'disable' and p_channel='smtp' and not exists(select from am_web.connections where provider='smtp' and decision='approved') then raise exception 'AM_NOT_ALLOWED';end if;
 if p_mode='test' then
 if not exists(select from am_web.channels where channel=p_channel and enabled) then raise exception 'AM_NOT_ALLOWED';end if;
 insert into am_web.outbox(channel) values(p_channel);
 else
 update am_web.channels set enabled=p_mode='enable' where channel=p_channel;
 if p_mode='disable' then update am_web.outbox set state='cancelled' where channel=p_channel and state='queued';end if;
 end if;
 insert into am_web.audit(actor,action,entity_id,after_value) values(auth.uid(),'dispatch',p_channel,p_mode);
 end if;
 return jsonb_build_object('channels',(select jsonb_agg(c) from am_web.channels c),'logs',
 (select coalesce(jsonb_agg(x),'[]'::jsonb) from (select channel,state,attempts,made from am_web.outbox order by made desc limit 30)x));
end $$;
revoke all on function public.am_dispatch_status(text,text) from public,anon,authenticated;
grant execute on function public.am_dispatch_status(text,text) to authenticated;
create or replace function am_web.take_job() returns jsonb language sql security definer set search_path='' as $$
 update am_web.outbox o set state='sending',attempts=attempts+1,due=now()+interval '5 minutes'
 where id=(select q.id from am_web.outbox q join am_web.channels c using(channel)
 where c.enabled and (c.channel='webhook' or exists(select from am_web.connections where provider='smtp' and decision='approved'))
 and q.due<=now() and q.made>now()-interval '1 day' and
 (q.state='queued' or (q.state='sending' and q.channel='webhook' and q.attempts<3))
 order by q.due limit 1 for update of q skip locked)
 returning jsonb_build_object('id',o.id,'channel',o.channel,'attempt',o.attempts,'test',o.notice is null)
$$;
create or replace function am_web.finish_job(job uuid,attempt int,result text) returns void language plpgsql security definer set search_path='' as $$
declare outcome text;
begin
 if result not in ('accepted','failed','unknown') then raise exception 'bad result';end if;
 update am_web.outbox set state=case when result='failed' and attempts<3 then 'queued' else result end,
 due=now()+interval '2 minutes'*attempts where id=job and attempts=attempt and state='sending' returning state into outcome;
 if outcome in ('failed','unknown') then insert into am_web.alerts(category,team) values('delivery_error','manager');end if;
end $$;
revoke all on function am_web.take_job(),am_web.finish_job(uuid,int,text) from public,anon,authenticated;
commit;
