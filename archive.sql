begin;
alter table public.am_cms_entries add column if not exists archived boolean not null default false;
revoke delete on public.am_cms_entries from authenticated,anon,public;
create or replace function am_web.cms_stamp() returns trigger language plpgsql security definer set search_path='' as $$
begin
 if am_web.staff_role()<>'manager' and (new.published or (tg_op='UPDATE' and old.published)) then raise exception 'AM_NOT_ALLOWED';end if;
 if new.archived then new.published:=false;end if;
 new.updated_at:=clock_timestamp();
 insert into am_web.audit(actor,action,entity_id,after_value) values(auth.uid(),'cms_'||tg_op,new.id::text,case when new.archived then 'archive' when new.published then 'publish' else 'draft' end);
 return new;
end$$;
revoke all on function am_web.cms_stamp() from public,anon,authenticated;
create or replace trigger am_stamp before insert or update on public.am_cms_entries for each row execute function am_web.cms_stamp();
create or replace function am_web.review_update() returns trigger language plpgsql security definer set search_path='' as $$
begin
 if am_web.staff_role()<>'manager' and (new.published or (tg_op='UPDATE' and old.published)) then raise exception 'AM_NOT_ALLOWED';end if;
 return new;
end$$;
revoke all on function am_web.review_update() from public,anon,authenticated;
create or replace trigger am_review before insert or update on am_web.content_updates for each row execute function am_web.review_update();
notify pgrst,'reload schema';
commit;
