-- A reader's own photo of a cover, for books the catalogues have no picture of. Only its owner sees it.
-- Kept small (made on the phone) and removed together with the book or the account.
create table public.book_photos (
  book_id uuid primary key,
  user_id uuid not null default auth.uid(),
  data text not null check (data ~ '^data:image/jpeg;base64,[A-Za-z0-9+/=]+$' and char_length(data) <= 90000),
  updated_at timestamptz not null default now(),
  foreign key (book_id, user_id) references public.books (id, user_id) on delete cascade
);
alter table public.book_photos enable row level security;
revoke all on public.book_photos from anon;
grant select, insert, update, delete on public.book_photos to authenticated;
create policy own_photos on public.book_photos for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

create or replace function public.export_my_data() returns jsonb
language sql stable security definer set search_path = '' as $$
  select public.export_base_data() || jsonb_build_object(
    'sharing', (select to_jsonb(s) from public.sharing s where user_id = auth.uid()),
    'reviews', (select coalesce(jsonb_agg(t), '[]') from public.reviews t where user_id = auth.uid()),
    'cover_photos', (select coalesce(jsonb_agg(p), '[]') from public.book_photos p where user_id = auth.uid()));
$$;
