begin;
-- Enforce non-overlap for appointments with a doctor. Existing records remain unchanged.
alter table am_web.requests add column if not exists duration_min integer not null default 1 check(duration_min between 1 and 480);
create table if not exists am_web.closures(
 doctor_id text references am_web.catalog(id),closed_on date,primary key(doctor_id,closed_on));
alter table am_web.closures enable row level security;
revoke all on am_web.closures from public,anon,authenticated;
create or replace function am_web.validate_slot() returns trigger language plpgsql security definer set search_path='' as $$
begin
 if new.doctor_id is null or new.status not in ('confirmed','completed') then return new;end if;
 perform 1 from am_web.catalog where id=new.doctor_id and kind='doctor' and parent_id=new.clinic_id for update;
 if not found then raise exception 'AM_INVALID_DOCTOR';end if;
 if new.status='confirmed' and (exists(select from am_web.closures where doctor_id=new.doctor_id and closed_on=new.requested_date) or exists(select from am_web.doctor_availability where doctor_id=new.doctor_id and state='closed')) then raise exception 'AM_DOCTOR_CLOSED';end if;
 if exists(select 1 from am_web.requests q where q.id<>new.id and q.doctor_id=new.doctor_id and q.status in ('confirmed','completed')
 and q.requested_date+q.requested_time<new.requested_date+new.requested_time+new.duration_min*interval '1 minute'
 and new.requested_date+new.requested_time<q.requested_date+q.requested_time+q.duration_min*interval '1 minute') then raise exception 'AM_SLOT_CONFLICT';end if;
 return new;
end$$;
revoke all on function am_web.validate_slot() from public,anon,authenticated;
create or replace trigger am_check_slot before insert or update of requested_date,requested_time,status,duration_min,doctor_id on am_web.requests for each row execute function am_web.validate_slot();
create or replace function public.am_agenda(p_from date,p_to date,p_doctor text default null,p_offset int default 0) returns jsonb language plpgsql security definer set search_path='' as $$
begin
 if am_web.staff_role() not in ('manager','reception') then raise exception 'AM_NOT_ALLOWED';end if;
 if p_to-p_from not between 0 and 31 then raise exception 'AM_INVALID_DATE';end if;
 return (select coalesce(jsonb_agg(t),'[]'::jsonb) from (select q.id,q.requested_date,q.requested_time,q.duration_min,q.status,q.updated_at,coalesce(c.title,q.payload->>'group') as title
 from am_web.requests q left join am_web.catalog c on c.id=q.doctor_id where q.requested_date between p_from and p_to and (p_doctor is null or q.doctor_id=p_doctor)
 order by q.requested_date,q.requested_time,q.id limit 50 offset greatest(p_offset,0))t);
end$$;
create or replace function public.am_move(p_id uuid,p_stamp timestamptz,p_day date,p_time time,p_minutes int) returns boolean language plpgsql security definer set search_path='' as $$
declare q am_web.requests%rowtype;
begin
 if am_web.staff_role() not in ('manager','reception') then raise exception 'AM_NOT_ALLOWED';end if;
 select * into q from am_web.requests where id=p_id and kind in ('booking','home') for update;
 if not found or q.updated_at is distinct from p_stamp then raise exception 'AM_CONFLICT';end if;
 if q.status in ('completed','cancelled') then raise exception 'AM_TERMINAL_STATUS';end if;
 if ((p_day+p_time) at time zone 'Asia/Aden')<=now() or p_minutes not between 1 and 480 or p_day>(now() at time zone 'Asia/Aden')::date+365 then raise exception 'AM_INVALID_DATE';end if;
 update am_web.requests set requested_date=p_day,requested_time=p_time,duration_min=p_minutes,updated_at=now() where id=p_id;
 insert into am_web.audit(actor,action,entity_id,before_value,after_value) values(auth.uid(),'reschedule',p_id::text,(q.requested_date+q.requested_time)::text,(p_day+p_time)::text);
 return true;
end$$;
create or replace function public.am_day_off(p_doctor text,p_day date,p_closed boolean default null) returns boolean language plpgsql security definer set search_path='' as $$
begin
 if am_web.staff_role() not in ('manager','reception') then raise exception 'AM_NOT_ALLOWED';end if;
 perform 1 from am_web.catalog where id=p_doctor and kind='doctor' for update;
 if not found then raise exception 'AM_INVALID_DOCTOR';end if;
 if p_closed then
 if exists(select from am_web.requests where doctor_id=p_doctor and requested_date=p_day and status='confirmed') then raise exception 'AM_SLOT_CONFLICT';end if;
 insert into am_web.closures values(p_doctor,p_day) on conflict do nothing;
 elsif p_closed=false then delete from am_web.closures where doctor_id=p_doctor and closed_on=p_day;end if;
 if p_closed is not null then insert into am_web.audit(actor,action,entity_id,after_value) values(auth.uid(),'holiday',p_doctor,p_day::text||':'||p_closed::text);end if;
 return exists(select from am_web.closures where doctor_id=p_doctor and closed_on=p_day);
end$$;
revoke all on function public.am_agenda(date,date,text,int),public.am_move(uuid,timestamptz,date,time,int),public.am_day_off(text,date,boolean) from public,anon,authenticated;
grant execute on function public.am_agenda(date,date,text,int),public.am_move(uuid,timestamptz,date,time,int),public.am_day_off(text,date,boolean) to authenticated;
notify pgrst,'reload schema';
commit;
