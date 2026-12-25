-- "Swap": a reader offers one of their books, to every signed-in reader or to friends only. Title, author,
-- catalogue cover and nickname are copied, because others never read the books or profiles tables.
-- Deleting the book or the account deletes the offer.
create table public.offers (
  book_id uuid primary key,
  user_id uuid not null default auth.uid(),
  kind text not null check (kind in ('give','swap','sell')),
  price text check (char_length(price) between 1 and 20),
  title text not null check (char_length(title) between 1 and 300),
  author text check (char_length(author) <= 300),
  cover text check (cover ~ '^https://(covers\.openlibrary\.org|books\.google\.com)/' and char_length(cover) <= 1000),
  name text not null check (char_length(name) between 1 and 60),
  lang text not null check (lang in ('uk','pl','en','ru','de','fr','be','cs','es','it','other')),
  country text not null check (country ~ '^[A-Z]{2}$'),
  city text check (char_length(city) between 1 and 60),
  everyone boolean not null default false,
  condition text not null default 'good' check (condition in ('new','like_new','good','worn')),
  note text check (char_length(note) between 1 and 200),
  reserved boolean not null default false,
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

-- "I want this book". The owner decides; only then may the asker read the owner's contact.
create table public.offer_requests (
  book_id uuid not null references public.offers (book_id) on delete cascade,
  from_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  name text not null check (char_length(name) between 1 and 60),
  accepted boolean not null default false,
  created_at timestamptz not null default now(),
  primary key (book_id, from_id)
);
alter table public.offer_requests enable row level security;
-- The offers subquery runs under the asker's own rules, so only a visible offer can be asked for.
create policy ask_offer on public.offer_requests for insert to authenticated with check (
  from_id = auth.uid() and not accepted
  and exists (select 1 from public.offers o where o.book_id = offer_requests.book_id and o.user_id <> auth.uid() and not o.reserved));
create policy see_requests on public.offer_requests for select to authenticated using (
  from_id = auth.uid() or exists (select 1 from public.offers o where o.book_id = offer_requests.book_id and o.user_id = auth.uid()));
create policy answer_requests on public.offer_requests for update to authenticated using (
  exists (select 1 from public.offers o where o.book_id = offer_requests.book_id and o.user_id = auth.uid()));
create policy drop_requests on public.offer_requests for delete to authenticated using (
  from_id = auth.uid() or exists (select 1 from public.offers o where o.book_id = offer_requests.book_id and o.user_id = auth.uid()));
revoke all on public.offer_requests from anon, authenticated;
grant select, insert, delete on public.offer_requests to authenticated;
grant update (accepted) on public.offer_requests to authenticated;

-- The contact sits apart from the offer, so it can have its own, stricter rule.
create table public.offer_contacts (
  book_id uuid primary key references public.offers (book_id) on delete cascade,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  contact text not null check (char_length(contact) between 1 and 100)
);
alter table public.offer_contacts enable row level security;
create policy own_contact on public.offer_contacts for all to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid()
    and exists (select 1 from public.offers o where o.book_id = offer_contacts.book_id and o.user_id = auth.uid()));
create policy read_contact_when_accepted on public.offer_contacts for select to authenticated using (
  exists (select 1 from public.offer_requests r where r.book_id = offer_contacts.book_id and r.from_id = auth.uid() and r.accepted));
revoke all on public.offer_contacts from anon, authenticated;
grant select, insert, update, delete on public.offer_contacts to authenticated;

-- The owner's photo of the very copy, seen by whoever sees the offer.
create table public.offer_photos (
  book_id uuid primary key references public.offers (book_id) on delete cascade,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  data text not null check (data ~ '^data:image/jpeg;base64,[A-Za-z0-9+/=]+$' and char_length(data) <= 90000)
);
alter table public.offer_photos enable row level security;
create policy see_offer_photo on public.offer_photos for select to authenticated
  using (exists (select 1 from public.offers o where o.book_id = offer_photos.book_id));
create policy own_offer_photo on public.offer_photos for all to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid()
    and exists (select 1 from public.offers o where o.book_id = offer_photos.book_id and o.user_id = auth.uid()));
revoke all on public.offer_photos from anon, authenticated;
grant select, insert, update, delete on public.offer_photos to authenticated;

-- Talk about one request: only the asker and the owner. It goes away with the request.
create table public.offer_messages (
  id uuid primary key default gen_random_uuid(),
  book_id uuid not null,
  from_id uuid not null,
  author_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  body text not null check (char_length(body) between 1 and 1000),
  created_at timestamptz not null default now(),
  foreign key (book_id, from_id) references public.offer_requests (book_id, from_id) on delete cascade
);
alter table public.offer_messages enable row level security;
-- The requests subquery runs under the reader's own rules, which admit only the two people.
create policy read_messages on public.offer_messages for select to authenticated using (
  exists (select 1 from public.offer_requests r where r.book_id = offer_messages.book_id and r.from_id = offer_messages.from_id));
create policy send_message on public.offer_messages for insert to authenticated with check (
  author_id = auth.uid()
  and exists (select 1 from public.offer_requests r where r.book_id = offer_messages.book_id and r.from_id = offer_messages.from_id));
revoke all on public.offer_messages from anon, authenticated;
grant select, insert on public.offer_messages to authenticated;

-- The data export includes the offers.
alter function public.export_my_data() rename to export_data_without_offers;
revoke execute on function public.export_data_without_offers() from public, anon, authenticated;
create function public.export_my_data() returns jsonb
language sql stable security definer set search_path = '' as $$
  select public.export_data_without_offers() || jsonb_build_object(
    'offers', (select coalesce(jsonb_agg(t), '[]') from public.offers t where user_id = auth.uid()),
    'offer_contacts', (select coalesce(jsonb_agg(t), '[]') from public.offer_contacts t where user_id = auth.uid()),
    'offer_requests', (select coalesce(jsonb_agg(t), '[]') from public.offer_requests t where from_id = auth.uid()),
    'offer_photos', (select coalesce(jsonb_agg(t), '[]') from public.offer_photos t where user_id = auth.uid()),
    'offer_messages', (select coalesce(jsonb_agg(t), '[]') from public.offer_messages t where author_id = auth.uid()));
$$;
revoke execute on function public.export_my_data() from public, anon;
grant execute on function public.export_my_data() to authenticated;
