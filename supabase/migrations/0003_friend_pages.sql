-- Profile photo: a small square picture kept in the profile row, so the existing rules apply to it:
-- the same people who see the name see the photo, the export includes it, account deletion removes it.
alter table public.profiles add column avatar text
  check (avatar ~ '^data:image/jpeg;base64,[A-Za-z0-9+/=]+$' and char_length(avatar) <= 60000);

-- Off until the person switches it on.
alter table public.sharing add column titles boolean not null default false;

-- Finished books of an accepted friend who agreed; null otherwise. Never notes, never other columns.
create function public.friend_books(friend uuid) returns jsonb
language sql stable security definer set search_path = '' as $$
  select case when public.are_friends(auth.uid(), friend)
      and exists (select 1 from public.sharing s where s.user_id = friend and s.titles)
    then (select coalesce(jsonb_agg(jsonb_build_object(
        'title', b.title, 'author', b.author, 'rating', b.rating, 'finished_on', b.finished_on)
        order by b.finished_on desc nulls last, b.title), '[]')
      from public.books b where b.user_id = friend and b.status = 'finished')
  end;
$$;
revoke execute on function public.friend_books(uuid) from public, anon;
grant execute on function public.friend_books(uuid) to authenticated;
