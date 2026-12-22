-- Disposable, EMPTY CI database only. No external connections.
create role anon;
create role authenticated;
create schema auth;
create table auth.users(id uuid primary key,email text,email_confirmed_at timestamptz,deleted_at timestamptz);
create function auth.uid() returns uuid language sql as $$ select current_setting('test.uid',true)::uuid $$;
create function auth.jwt() returns jsonb language sql as $$ select jsonb_build_object('aal',current_setting('test.aal',true)) $$;
\ir ../supabase/almamoon-supabase-setup.sql
\ir ../supabase/cms-upgrade.sql
\ir ../supabase/enterprise.sql
\ir ../supabase/polls.sql
\ir ../supabase/archive.sql
\ir ../supabase/operations.sql
\ir ../supabase/directory.sql
\ir ../supabase/workflows.sql
\ir ../supabase/dispatch.sql
begin;
insert into auth.users values('10000000-0000-4000-8000-000000000001','example@example.invalid',now(),null);
insert into am_web.staff(user_id,role) select id,'manager' from auth.users;
set local test.uid='10000000-0000-4000-8000-000000000001';
set local test.aal='aal1';
set local role authenticated;
do $$begin
 begin perform public.am_web_admin_session();raise exception 'MFA bypass';exception when insufficient_privilege then null;end;
end$$;
set local test.aal='aal2';
select public.am_save('index',0,'{"edits":{},"blocks":[],"title":"Draft"}','draft');
insert into public.am_cms_entries(page,category,title) values('index','test','draft');
set local role anon;
do $$begin
 if public.am_live('index') is not null or exists(select from public.am_cms_entries) then raise exception 'Draft leak';end if;
 begin perform 1 from am_web.requests;raise exception 'Private access';exception when insufficient_privilege then null;end;
end$$;
set local role authenticated;
select public.am_save('index',1,'{"edits":{},"blocks":[],"title":"Approved","poll":"Test question"}','publish');
do $$begin
 if (public.am_live('index')->>'title') is distinct from 'Approved' then raise exception 'Publish failure';end if;
 begin perform public.am_save('index',1,'{"edits":{},"blocks":[]}','draft');raise exception 'Conflict missing';exception when others then if sqlerrm<>'AM_CONFLICT' then raise;end if;end;
end$$;
select public.am_web_admin_settings(true,false);
set local role anon;
select public.am_rate_page('index','Test question',4);
do $$begin
 begin perform public.am_rate_page('index','Wrong question',5);raise exception 'wrong poll accepted';exception when others then if sqlerrm<>'AM_INVALID_REQUEST' then raise;end if;end;
 begin perform public.am_poll_results();raise exception 'results leaked';exception when insufficient_privilege then null;end;
end$$;
set local role authenticated;
do $$begin
 if (public.am_poll_results()->0->>'total') is distinct from '1' then raise exception 'vote missing';end if;
end$$;
select public.am_save('index',2,'{"blocks":[],"edits":{},"form":{"title":"Feedback","team":"quality","active":true,"items":[{"label":"Choice","type":"select","options":"A|B","required":true}]}}','publish');
set local role anon;
select public.am_send_form('index',public.am_live('index')->'form','["A"]',true);
do $$begin
 begin perform public.am_send_form('index',public.am_live('index')->'form','["C"]',true);raise exception 'bad option';exception when others then if sqlerrm<>'AM_INVALID_REQUEST' then raise;end if;end;
 begin perform public.am_answers();raise exception 'privacy';exception when insufficient_privilege then null;end;
end$$;
set local role authenticated;
do $$begin
 if jsonb_array_length(public.am_answers())<>1 or jsonb_array_length(public.am_alerts())<1 then raise exception 'missing response';end if;
 perform public.am_integrations('sms','pending');
 perform public.am_dispatch_status('webhook','enable');
 perform public.am_dispatch_status('webhook','test');
end$$;
reset role;
do $$declare j jsonb:=am_web.take_job();begin
 if j->>'channel' is distinct from 'webhook' then raise exception 'dispatch missing';end if;
 perform am_web.finish_job((j->>'id')::uuid,1,'accepted');
 if am_web.take_job() is not null then raise exception 'duplicate';end if;
end$$;
do $$declare d text;c text;begin
 select id,parent_id into strict d,c from am_web.catalog where kind='doctor' order by id limit 1;
 insert into am_web.requests(client_id,kind,full_name,phone,payload,doctor_id,clinic_id,requested_date,requested_time,status,duration_min)
 values(gen_random_uuid(),'booking','CI test','000000000','{}',d,c,current_date+2,'10:00','confirmed',30);
 begin
 insert into am_web.requests(client_id,kind,full_name,phone,payload,doctor_id,clinic_id,requested_date,requested_time,status,duration_min)
 values(gen_random_uuid(),'booking','CI test','000000000','{}',d,c,current_date+2,'10:15','confirmed',20);
 raise exception 'Overlap accepted';
 exception when others then if sqlerrm<>'AM_SLOT_CONFLICT' then raise;end if;end;
end$$;
rollback;
