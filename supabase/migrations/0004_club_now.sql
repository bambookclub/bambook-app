-- What a club is reading now, when it meets, and how far each member is.
alter table public.clubs
  add column book text check (char_length(book) between 1 and 300),
  add column meet_at timestamp; -- local time of the place where the club meets
alter table public.club_members
  add column progress smallint not null default 0 check (progress between 0 and 100);

grant update (book, meet_at) on public.clubs to authenticated;          -- policy rename_club: owner only
grant update (progress) on public.club_members to authenticated;
create policy own_progress on public.club_members for update to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

-- A new book starts everyone from zero.
create function public.reset_progress() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if new.book is distinct from old.book then
    update public.club_members set progress = 0 where club_id = new.id;
  end if;
  return new;
end $$;
create trigger clubs_new_book after update of book on public.clubs
  for each row execute function public.reset_progress();
