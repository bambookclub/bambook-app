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
