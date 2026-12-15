create table public.quantkit_progress(account text primary key,revision integer not null,state jsonb not null);
alter table public.quantkit_progress enable row level security;
revoke all on public.quantkit_progress from public,anon,authenticated;
create function public.quantkit_sync(p_secret text,p_account text,p_revision integer,p_state jsonb,p_seed boolean) returns jsonb language plpgsql security definer set search_path='' as $$
declare r public.quantkit_progress;
begin
if encode(sha256(convert_to(p_secret,'UTF8')),'hex') is distinct from 'REPLACE_WITH_SHA256_HEX' or p_account !~ '^[0-9a-f]{64}$' then raise insufficient_privilege; end if;
if p_state is null or p_seed then
 if p_seed and p_state is not null then insert into public.quantkit_progress values(p_account,p_revision,p_state) on conflict do nothing; end if;
 select * into r from public.quantkit_progress where account=p_account;
 return jsonb_build_object('revision',coalesce(r.revision,0),'state',r.state);
end if;
if p_revision=0 then insert into public.quantkit_progress values(p_account,1,p_state) on conflict do nothing;
else update public.quantkit_progress set revision=revision+1,state=p_state where account=p_account and revision=p_revision; end if;
return jsonb_build_object('changes',case when found then 1 else 0 end);
end; $$;
revoke all on function public.quantkit_sync(text,text,integer,jsonb,boolean) from public,anon,authenticated;
grant execute on function public.quantkit_sync(text,text,integer,jsonb,boolean) to anon;
