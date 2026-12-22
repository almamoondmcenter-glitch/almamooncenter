begin;
create or replace function public.am_directory(p_admin boolean default false) returns jsonb language plpgsql stable security definer set search_path='' as $$
begin
 if p_admin then if am_web.staff_role()<>'manager' then raise exception 'AM_NOT_ALLOWED';end if;end if;
 return (select coalesce(jsonb_agg(t),'[]'::jsonb) from (select x.id,x.kind,x.title,x.parent_id,p.title parent_title,x.group_id,x.details->>'summary' summary,x.details->>'schedule' schedule,x.details->>'version' version,x.details->>'enabled' enabled from am_web.catalog x join am_web.catalog p on p.id=x.parent_id where x.details->>'source'='directory' and (p_admin or x.details->>'enabled'='true') order by x.title)t);
end$$;
create or replace function public.am_record(p_id text,p_version text,p_kind text,p_parent text,p_title text,p_summary text,p_schedule text,p_enabled boolean) returns text language plpgsql security definer set search_path='' as $$
declare k text:=coalesce(p_id,'additional-'||gen_random_uuid()::text);g text;v text:=gen_random_uuid()::text;info jsonb;
begin
 if am_web.staff_role()<>'manager' then raise exception 'AM_NOT_ALLOWED';end if;
 if p_kind not in ('doctor','exam') or length(trim(coalesce(p_title,''))) not between 2 and 180 or length(p_summary)>3000 or length(p_schedule)>300 or p_enabled is null then raise exception 'AM_INVALID_REQUEST';end if;
 select group_id into g from am_web.catalog where id=p_parent and kind=case when p_kind='doctor' then 'clinic' else 'category' end;
 if not found then raise exception 'AM_INVALID_SERVICE';end if;
 info:=jsonb_build_object('source','directory','summary',p_summary,'schedule',p_schedule,'enabled',p_enabled,'version',v);
 if p_id is null then
 insert into am_web.catalog(id,kind,title,parent_id,group_id,details) values(k,p_kind,trim(p_title),p_parent,g,info);
 if p_kind='doctor' then insert into am_web.doctor_availability(doctor_id) values(k);end if;
 else
 update am_web.catalog set title=trim(p_title),details=info where id=k and kind=p_kind and parent_id=p_parent and details->>'source'='directory' and details->>'version'=p_version;
 if not found then raise exception 'AM_CONFLICT';end if;
 end if;
 insert into am_web.audit(actor,action,entity_id,after_value) values(auth.uid(),'directory_save',k,v);return k;
end$$;
create or replace function am_web.check_directory() returns trigger language plpgsql security definer set search_path='' as $$
begin
 if exists(select 1 from am_web.catalog where id in (new.doctor_id,new.payload->>'service') and details->>'source'='directory' and details->>'enabled' is distinct from 'true') then raise exception 'AM_INVALID_SERVICE';end if;
 return new;
end$$;
create or replace trigger am_directory_check before insert on am_web.requests for each row execute function am_web.check_directory();
revoke all on function am_web.check_directory(),public.am_record(text,text,text,text,text,text,text,boolean),public.am_directory(boolean) from public,anon,authenticated;
grant execute on function public.am_directory(boolean) to anon,authenticated;
grant execute on function public.am_record(text,text,text,text,text,text,text,boolean) to authenticated;
notify pgrst,'reload schema';
commit;
