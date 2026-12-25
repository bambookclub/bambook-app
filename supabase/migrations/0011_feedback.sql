-- Wishes and remarks about the app. A reader sees only their own; the owner reads them with the server key.
create table public.feedback (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  body text not null check (char_length(btrim(body)) between 1 and 2000),
  locale text not null check (locale in ('uk','pl','en','ru','de','fr')),
  created_at timestamptz not null default now()
);
alter table public.feedback enable row level security;
create policy read_own_feedback on public.feedback for select to authenticated using (user_id = auth.uid());
create policy send_feedback on public.feedback for insert to authenticated with check (user_id = auth.uid());
revoke all on public.feedback from anon, authenticated;
grant select on public.feedback to authenticated;
-- The date is always set by the database, so the daily limit cannot be dodged.
grant insert (body, locale) on public.feedback to authenticated;

-- At most ten messages a day from one person.
create function public.limit_feedback() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if (select count(*) from public.feedback where user_id = new.user_id and created_at > now() - interval '1 day') >= 10 then
    raise exception 'too many messages';
  end if;
  return new;
end $$;
revoke execute on function public.limit_feedback() from public, anon, authenticated;
create trigger limit_feedback before insert on public.feedback for each row execute function public.limit_feedback();

-- The data export includes the messages.
alter function public.export_my_data() rename to export_data_without_feedback;
revoke execute on function public.export_data_without_feedback() from public, anon, authenticated;
create function public.export_my_data() returns jsonb
language sql stable security definer set search_path = '' as $$
  select public.export_data_without_feedback() || jsonb_build_object(
    'feedback', (select coalesce(jsonb_agg(t), '[]') from public.feedback t where user_id = auth.uid()));
$$;
revoke execute on function public.export_my_data() from public, anon;
grant execute on function public.export_my_data() to authenticated;
