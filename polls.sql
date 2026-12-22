begin;
create table if not exists am_web.poll_totals(
 page text not null,question text not null,score int not null check(score between 1 and 5),
 votes bigint not null default 0,primary key(page,question,score));
alter table am_web.poll_totals enable row level security;
revoke all on am_web.poll_totals from public,anon,authenticated;
create table if not exists am_web.poll_window(slot boolean primary key check(slot),stamp timestamptz not null,n int not null);
alter table am_web.poll_window enable row level security;
revoke all on am_web.poll_window from public,anon,authenticated;
create or replace function public.am_rate_page(p_page text,p_question text,p_score int)
returns boolean language plpgsql security definer set search_path='' as $$
declare t timestamptz:=date_trunc('minute',clock_timestamp()); c int;
begin
 if not coalesce((select intake_enabled from am_web.settings where id),false)
 or p_page is null or length(p_page)>200 or p_question is null or length(trim(p_question)) not between 4 and 180
 or p_score is null or p_score not between 1 and 5
 or (public.am_live(p_page)->>'poll') is distinct from p_question then raise exception 'AM_INVALID_REQUEST';end if;
 insert into am_web.poll_window as w values(true,t,1) on conflict(slot) do update
 set stamp=greatest(w.stamp,t), n=case when w.stamp<t then 1 else w.n+1 end returning n into c;
 if c>60 then raise exception 'AM_RATE_LIMIT';end if;
 insert into am_web.poll_totals as v values(p_page,p_question,p_score,1)
 on conflict(page,question,score) do update set votes=v.votes+1;
 return true;
end $$;
create or replace function public.am_poll_results() returns jsonb language plpgsql security definer set search_path='' as $$
begin
 if coalesce(am_web.staff_role(),'') not in ('manager','quality') then raise exception 'AM_FORBIDDEN';end if;
 return (select coalesce(jsonb_agg(r order by r.page,r.question),'[]'::jsonb) from
 (select page,question,sum(votes) total,round(sum(score*votes)::numeric/sum(votes),2) mean,jsonb_object_agg(score,votes) counts
 from am_web.poll_totals group by page,question) r);
end $$;
revoke all on function public.am_rate_page(text,text,int),public.am_poll_results() from public,anon,authenticated;
grant execute on function public.am_rate_page(text,text,int) to anon,authenticated;
grant execute on function public.am_poll_results() to authenticated;
commit;
