-- "Swap": a reader offers one of their books, to every signed-in reader or to friends only. Title, author,
-- catalogue cover and nickname are copied, because others never read the books or profiles tables.
-- Deleting the book or the account deletes the offer.
create table public.offers (
  book_id uuid primary key,
  user_id uuid not null default auth.uid(),
  kind text not null check (kind in ('give','swap','sell')),
  price text check (char_length(price) between 1 and 20),
  contact text check (char_length(contact) between 1 and 100),
  title text not null check (char_length(title) between 1 and 300),
  author text check (char_length(author) <= 300),
  cover text check (cover ~ '^https://(covers\.openlibrary\.org|books\.google\.com)/' and char_length(cover) <= 1000),
  name text not null check (char_length(name) between 1 and 60),
  lang text not null check (lang in ('uk','pl','en','ru','de','fr','be','cs','es','it','other')),
  country text not null check (country ~ '^[A-Z]{2}$'),
  city text check (char_length(city) between 1 and 60),
  everyone boolean not null default false,
  created_at timestamptz not null default now(),
  foreign key (book_id, user_id) references public.books (id, user_id) on delete cascade
);
alter table public.offers enable row level security;
create policy read_offers on public.offers for select to authenticated
  using (user_id = auth.uid() or everyone or public.are_friends(auth.uid(), user_id));
create policy write_offers on public.offers for insert to authenticated with check (user_id = auth.uid());
create policy edit_offers on public.offers for update to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy delete_offers on public.offers for delete to authenticated using (user_id = auth.uid());
revoke all on public.offers from anon, authenticated;
grant select, insert, update, delete on public.offers to authenticated;

-- The data export includes the offers.
alter function public.export_my_data() rename to export_data_without_offers;
revoke execute on function public.export_data_without_offers() from public, anon, authenticated;
create function public.export_my_data() returns jsonb
language sql stable security definer set search_path = '' as $$
  select public.export_data_without_offers() || jsonb_build_object(
    'offers', (select coalesce(jsonb_agg(t), '[]') from public.offers t where user_id = auth.uid()));
$$;
revoke execute on function public.export_my_data() from public, anon;
grant execute on function public.export_my_data() to authenticated;
