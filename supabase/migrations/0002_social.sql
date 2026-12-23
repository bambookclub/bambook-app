-- Friend or acquaintance, chosen by the person who opens an invitation.
alter table public.friendships add column kind text not null default 'friend' check (kind in ('friend','acquaintance'));

-- Taking part is off until the person switches it on.
create table public.sharing (
  user_id uuid primary key default auth.uid() references auth.users(id) on delete cascade,
  counts boolean not null default false,   -- friends see how many books I finished
  ratings boolean not null default false   -- my ratings count, without my name, in the common list
);

-- A review is written for friends. Deleting the book or the account deletes it.
create table public.reviews (
  book_id uuid primary key,
  user_id uuid not null default auth.uid(),
  title text not null check (char_length(title) between 1 and 300),
  author text,
  body text not null check (char_length(body) between 1 and 1000),
  created_at timestamptz not null default now(),
  foreign key (book_id, user_id) references public.books (id, user_id) on delete cascade
);

alter table public.sharing enable row level security;
alter table public.reviews enable row level security;
create policy own_sharing on public.sharing for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy read_reviews on public.reviews for select to authenticated
  using (user_id = auth.uid() or public.are_friends(auth.uid(), user_id));
create policy write_reviews on public.reviews for insert to authenticated with check (user_id = auth.uid());
create policy edit_reviews on public.reviews for update to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy delete_reviews on public.reviews for delete to authenticated using (user_id = auth.uid());
revoke all on public.sharing, public.reviews from anon, authenticated;
grant select, insert, update, delete on public.sharing, public.reviews to authenticated;

-- Numbers only, never titles. Me, and friends who switched it on.
create function public.reading_counts() returns table (user_id uuid, this_month int, this_year int)
language sql stable security definer set search_path = '' as $$
  select p.id,
    count(b.id) filter (where b.finished_on >= date_trunc('month', current_date))::int,
    count(b.id) filter (where b.finished_on >= date_trunc('year', current_date))::int
  from public.profiles p
  left join public.books b on b.user_id = p.id and b.status = 'finished'
  where p.id = auth.uid()
     or (public.are_friends(auth.uid(), p.id)
         and exists (select 1 from public.sharing s where s.user_id = p.id and s.counts))
  group by p.id;
$$;

-- Common list: a book appears only when at least three people who agreed have rated it.
create function public.top_books() returns table (title text, author text, average numeric, votes int)
language sql stable security definer set search_path = '' as $$
  select min(b.title), min(b.author), round(avg(b.rating), 2), count(distinct b.user_id)::int
  from public.books b
  join public.sharing s on s.user_id = b.user_id and s.ratings
  where b.rating is not null
  group by lower(btrim(b.title)), lower(btrim(coalesce(b.author, '')))
  having count(distinct b.user_id) >= 3
  order by 3 desc, 4 desc
  limit 100;
$$;
revoke execute on function public.reading_counts(), public.top_books() from public, anon;
grant execute on function public.reading_counts(), public.top_books() to authenticated;

-- The data export includes the new tables.
alter function public.export_my_data() rename to export_base_data;
revoke execute on function public.export_base_data() from public, anon, authenticated;
create function public.export_my_data() returns jsonb
language sql stable security definer set search_path = '' as $$
  select public.export_base_data() || jsonb_build_object(
    'sharing', (select to_jsonb(s) from public.sharing s where user_id = auth.uid()),
    'reviews', (select coalesce(jsonb_agg(t), '[]') from public.reviews t where user_id = auth.uid()));
$$;
revoke execute on function public.export_my_data() from public, anon;
grant execute on function public.export_my_data() to authenticated;
