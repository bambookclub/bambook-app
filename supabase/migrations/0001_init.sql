-- BamBook Club: initial schema. Every table has RLS; user data cascades from auth.users.

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null check (char_length(display_name) between 1 and 60),
  locale text not null default 'en' check (locale in ('uk','pl','en','ru','de','fr')),
  created_at timestamptz not null default now()
);

create table public.books (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  title text not null check (char_length(title) between 1 and 300),
  author text,
  isbn text,
  legal_url text check (legal_url ~ '^https://'),
  status text not null default 'planned' check (status in ('planned','reading','finished','dropped')),
  rating numeric(2,1) check (rating between 0.5 and 5 and rating * 2 = floor(rating * 2)),
  started_on date,
  finished_on date,
  created_at timestamptz not null default now(),
  unique (id, user_id)
);

create table public.notes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid(),
  book_id uuid not null,
  kind text not null default 'note' check (kind in ('note','quote')),
  body text not null check (char_length(body) between 1 and 5000),
  created_at timestamptz not null default now(),
  foreign key (book_id, user_id) references public.books(id, user_id) on delete cascade
);

create table public.friendships (
  requester_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  addressee_id uuid not null references auth.users(id) on delete cascade,
  accepted boolean not null default false,
  created_at timestamptz not null default now(),
  primary key (requester_id, addressee_id),
  check (requester_id <> addressee_id)
);

create table public.recommendations (
  id uuid primary key default gen_random_uuid(),
  from_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  to_id uuid not null references auth.users(id) on delete cascade,
  title text not null check (char_length(title) between 1 and 300),
  author text,
  message text check (char_length(message) <= 1000),
  created_at timestamptz not null default now()
);

-- Deleting the owner's account deletes the club and all its posts.
create table public.clubs (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  name text not null check (char_length(name) between 1 and 80),
  invite_code uuid not null default gen_random_uuid() unique,
  created_at timestamptz not null default now()
);

create table public.club_members (
  club_id uuid not null references public.clubs(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  joined_at timestamptz not null default now(),
  primary key (club_id, user_id)
);

create table public.club_posts (
  id uuid primary key default gen_random_uuid(),
  club_id uuid not null references public.clubs(id) on delete cascade,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  body text not null check (char_length(body) between 1 and 5000),
  is_spoiler boolean not null default false,
  created_at timestamptz not null default now()
);

-- Catalog text only (never user text). Written and read by the server with the service role.
create table public.translation_cache (
  source_hash text not null,
  target_lang text not null,
  translated text not null,
  created_at timestamptz not null default now(),
  primary key (source_hash, target_lang)
);

-- Helpers (security definer avoids recursive RLS)
create function public.is_club_member(c uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.club_members where club_id = c and user_id = auth.uid());
$$;

create function public.are_friends(a uuid, b uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.friendships where accepted
    and ((requester_id = a and addressee_id = b) or (requester_id = b and addressee_id = a)));
$$;

create function public.add_owner_as_member() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.club_members (club_id, user_id) values (new.id, new.owner_id);
  return new;
end $$;
create trigger clubs_owner_member after insert on public.clubs
  for each row execute function public.add_owner_as_member();

create function public.join_club(code uuid) returns uuid
language plpgsql security definer set search_path = '' as $$
declare c uuid;
begin
  if auth.uid() is null then raise exception 'not authenticated'; end if;
  select id into c from public.clubs where invite_code = code;
  if c is null then raise exception 'invalid invite code'; end if;
  insert into public.club_members (club_id, user_id) values (c, auth.uid()) on conflict do nothing;
  return c;
end $$;

-- RLS
alter table public.profiles enable row level security;
alter table public.books enable row level security;
alter table public.notes enable row level security;
alter table public.friendships enable row level security;
alter table public.recommendations enable row level security;
alter table public.clubs enable row level security;
alter table public.club_members enable row level security;
alter table public.club_posts enable row level security;
alter table public.translation_cache enable row level security; -- no policies on purpose

create policy own_profile on public.profiles for all to authenticated
  using (id = auth.uid()) with check (id = auth.uid());
create policy connected_profiles on public.profiles for select to authenticated using (
  public.are_friends(auth.uid(), id)
  or exists (select 1 from public.club_members m where m.user_id = profiles.id and public.is_club_member(m.club_id))
  or exists (select 1 from public.friendships f where f.addressee_id = auth.uid() and f.requester_id = profiles.id));

create policy own_books on public.books for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy own_notes on public.notes for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy see_friendship on public.friendships for select to authenticated
  using (auth.uid() in (requester_id, addressee_id));
create policy request_friendship on public.friendships for insert to authenticated
  with check (requester_id = auth.uid() and not accepted);
create policy accept_friendship on public.friendships for update to authenticated
  using (addressee_id = auth.uid()) with check (addressee_id = auth.uid());
create policy end_friendship on public.friendships for delete to authenticated
  using (auth.uid() in (requester_id, addressee_id));

create policy see_recommendation on public.recommendations for select to authenticated
  using (auth.uid() in (from_id, to_id));
create policy send_recommendation on public.recommendations for insert to authenticated
  with check (from_id = auth.uid() and public.are_friends(from_id, to_id));
create policy delete_recommendation on public.recommendations for delete to authenticated
  using (auth.uid() in (from_id, to_id));

create policy see_club on public.clubs for select to authenticated
  using (owner_id = auth.uid() or public.is_club_member(id));
create policy create_club on public.clubs for insert to authenticated with check (owner_id = auth.uid());
create policy rename_club on public.clubs for update to authenticated
  using (owner_id = auth.uid()) with check (owner_id = auth.uid());
create policy delete_club on public.clubs for delete to authenticated using (owner_id = auth.uid());

create policy see_members on public.club_members for select to authenticated
  using (public.is_club_member(club_id));
create policy leave_or_remove on public.club_members for delete to authenticated using (
  user_id = auth.uid()
  or exists (select 1 from public.clubs c where c.id = club_id and c.owner_id = auth.uid()));

create policy read_posts on public.club_posts for select to authenticated
  using (user_id = auth.uid() or public.is_club_member(club_id));
create policy write_posts on public.club_posts for insert to authenticated
  with check (user_id = auth.uid() and public.is_club_member(club_id));
create policy delete_posts on public.club_posts for delete to authenticated using (
  user_id = auth.uid()
  or exists (select 1 from public.clubs c where c.id = club_id and c.owner_id = auth.uid()));

-- Explicit table privileges: do not rely on Supabase auto-granting. Nothing for anon.
revoke all on public.profiles, public.books, public.notes, public.friendships, public.recommendations,
  public.clubs, public.club_members, public.club_posts, public.translation_cache from anon, authenticated;
grant usage on schema public to authenticated, service_role;
grant select, insert, update, delete on public.profiles, public.books, public.notes to authenticated;
grant select, insert, delete on public.friendships, public.recommendations, public.clubs, public.club_posts to authenticated;
grant select, delete on public.club_members to authenticated;
grant select, insert, update, delete on public.translation_cache to service_role;

-- Only these columns may be updated
grant update (accepted) on public.friendships to authenticated;
grant update (name) on public.clubs to authenticated;

-- GDPR
create function public.export_my_data() returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'profile', (select to_jsonb(p) from public.profiles p where id = auth.uid()),
    'books', (select coalesce(jsonb_agg(t), '[]') from public.books t where user_id = auth.uid()),
    'notes', (select coalesce(jsonb_agg(t), '[]') from public.notes t where user_id = auth.uid()),
    'friendships', (select coalesce(jsonb_agg(t), '[]') from public.friendships t where auth.uid() in (requester_id, addressee_id)),
    'recommendations', (select coalesce(jsonb_agg(t), '[]') from public.recommendations t where auth.uid() in (from_id, to_id)),
    'clubs_owned', (select coalesce(jsonb_agg(t), '[]') from public.clubs t where owner_id = auth.uid()),
    'memberships', (select coalesce(jsonb_agg(t), '[]') from public.club_members t where user_id = auth.uid()),
    'posts', (select coalesce(jsonb_agg(t), '[]') from public.club_posts t where user_id = auth.uid()));
$$;

create function public.delete_my_account() returns void
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'not authenticated'; end if;
  delete from auth.users where id = auth.uid();
end $$;

revoke execute on function public.join_club(uuid), public.export_my_data(), public.delete_my_account() from public, anon;
grant execute on function public.join_club(uuid), public.export_my_data(), public.delete_my_account() to authenticated;
