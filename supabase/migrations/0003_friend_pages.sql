-- Profile photo: a small square picture kept in the profile row, so the existing rules apply to it:
-- the same people who see the name see the photo, the export includes it, account deletion removes it.
alter table public.profiles add column avatar text
  check (avatar ~ '^data:image/jpeg;base64,[A-Za-z0-9+/=]+$' and char_length(avatar) <= 60000);

-- Who sees the list of finished books: every signed-in reader, friends, or only the owner (the start value).
alter table public.sharing add column shelf text not null default 'private'
  check (shelf in ('all','friends','private'));

-- A reader's page: name, photo and finished books, only if the owner's choice lets the caller see it;
-- null otherwise. Never notes, never other columns.
create function public.shelf_of(reader uuid) returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('name', p.display_name, 'avatar', p.avatar, 'books',
      (select coalesce(jsonb_agg(jsonb_build_object(
          'title', b.title, 'author', b.author, 'rating', b.rating, 'finished_on', b.finished_on)
          order by b.finished_on desc nulls last, b.title), '[]')
        from public.books b where b.user_id = reader and b.status = 'finished'))
  from public.profiles p
  join public.sharing s on s.user_id = p.id
  where p.id = reader and auth.uid() is not null
    and (s.shelf = 'all' or (s.shelf = 'friends' and public.are_friends(auth.uid(), reader)));
$$;
revoke execute on function public.shelf_of(uuid) from public, anon;
grant execute on function public.shelf_of(uuid) to authenticated;

-- "Your friend reached a new level": only friends who take part in the ranking. The day of the
-- 1st, 5th, 12th or 50th book of this year, if it was in the last two weeks.
create function public.friend_levels() returns table (user_id uuid, name text, books int)
language sql stable security definer set search_path = '' as $$
  with ranked as (
    select b.user_id, b.finished_on, row_number() over (partition by b.user_id order by b.finished_on)::int as n
    from public.books b
    join public.sharing s on s.user_id = b.user_id and s.counts
    where b.status = 'finished' and b.finished_on >= date_trunc('year', current_date)
      and public.are_friends(auth.uid(), b.user_id)
  )
  select distinct on (r.user_id) r.user_id, p.display_name, r.n
  from ranked r join public.profiles p on p.id = r.user_id
  where r.n in (1, 5, 12, 50) and r.finished_on > current_date - 14
  order by r.user_id, r.n desc;
$$;
revoke execute on function public.friend_levels() from public, anon;
grant execute on function public.friend_levels() to authenticated;
