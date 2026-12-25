-- Phone notifications. A subscription is the address of one browser; only the known push services
-- are accepted, so the site never posts to an address somebody made up.
create table public.push_subscriptions (
  endpoint text primary key check (char_length(endpoint) <= 1000 and endpoint ~
    '^https://(fcm\.googleapis\.com|updates\.push\.services\.mozilla\.com|[a-z0-9.-]+\.push\.apple\.com|[a-z0-9.-]+\.notify\.windows\.com)/'),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  p256dh text not null check (char_length(p256dh) between 1 and 200),
  auth text not null check (char_length(auth) between 1 and 100),
  locale text not null check (locale in ('uk','pl','en','ru','de','fr')),
  created_at timestamptz not null default now()
);
alter table public.push_subscriptions enable row level security;
create policy own_push on public.push_subscriptions for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());
revoke all on public.push_subscriptions from anon, authenticated;
grant select, delete on public.push_subscriptions to authenticated;

-- A phone belongs to whoever switched notifications on in it last.
create function public.save_push(p_endpoint text, p_p256dh text, p_auth text, p_locale text) returns void
language sql security definer set search_path = '' as $$
  insert into public.push_subscriptions (endpoint, user_id, p256dh, auth, locale)
  select p_endpoint, auth.uid(), p_p256dh, p_auth, p_locale where auth.uid() is not null
  on conflict (endpoint) do update set user_id = excluded.user_id, p256dh = excluded.p256dh, auth = excluded.auth, locale = excluded.locale;
$$;

-- The other side of a talk. Nothing for anyone who is not one of its two people.
create function public.push_targets_chat(p_book uuid, p_from uuid)
returns table (endpoint text, p256dh text, auth text, locale text)
language sql stable security definer set search_path = '' as $$
  select s.endpoint, s.p256dh, s.auth, s.locale
  from public.offer_requests r
  join public.offers o on o.book_id = r.book_id
  join public.push_subscriptions s on s.user_id = case when auth.uid() = r.from_id then o.user_id else r.from_id end
  where r.book_id = p_book and r.from_id = p_from and auth.uid() in (r.from_id, o.user_id);
$$;

-- Readers in the same country who want to read the offered book and may see the offer. No names or ids.
create function public.push_targets_wanted(p_book uuid)
returns table (endpoint text, p256dh text, auth text, locale text)
language sql stable security definer set search_path = '' as $$
  select s.endpoint, s.p256dh, s.auth, s.locale
  from public.offers o
  join public.push_subscriptions s on s.user_id <> o.user_id
  join auth.users u on u.id = s.user_id
  where o.book_id = p_book and o.user_id = auth.uid()
    and u.raw_user_meta_data -> 'bb_profile' ->> 'country' = o.country
    and (o.everyone or public.are_friends(o.user_id, s.user_id))
    and exists (select 1 from public.books b where b.user_id = s.user_id and b.status = 'planned' and lower(b.title) = lower(o.title))
  limit 200;
$$;

revoke execute on function public.save_push(text, text, text, text), public.push_targets_chat(uuid, uuid), public.push_targets_wanted(uuid) from public, anon;
grant execute on function public.save_push(text, text, text, text), public.push_targets_chat(uuid, uuid), public.push_targets_wanted(uuid) to authenticated;

-- The data export includes the subscriptions.
alter function public.export_my_data() rename to export_data_without_push;
revoke execute on function public.export_data_without_push() from public, anon, authenticated;
create function public.export_my_data() returns jsonb
language sql stable security definer set search_path = '' as $$
  select public.export_data_without_push() || jsonb_build_object(
    'push_subscriptions', (select coalesce(jsonb_agg(t), '[]') from public.push_subscriptions t where user_id = auth.uid()));
$$;
revoke execute on function public.export_my_data() from public, anon;
grant execute on function public.export_my_data() to authenticated;
