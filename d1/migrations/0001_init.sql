-- BamBookClub on Cloudflare D1 (SQLite): the structure of supabase/migrations/0001-0011 in one file.
-- D1 has no row level security: who may see or change a row is decided by the server code alone.
-- Deleting a row of users removes everything that belongs to that person (the cascades below).

create table users (
  id text primary key,                 -- the same id as before, so old data moves unchanged
  google_id text unique,
  email text not null unique,
  meta text not null default '{}' check (json_valid(meta)),
  created_at text not null default (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
create table sessions (
  token_hash text primary key,         -- only a hash of the cookie is kept
  user_id text not null references users(id) on delete cascade,
  expires_at text not null
);
create table profiles (
  id text primary key references users(id) on delete cascade,
  display_name text not null check (length(display_name) between 1 and 60),
  locale text not null default 'en' check (locale in ('uk','pl','en','ru','de','fr')),
  avatar text check (avatar like 'data:image/jpeg;base64,%' and length(avatar) <= 60000),
  created_at text not null default (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
create table books (
  id text primary key default (lower(hex(randomblob(4))||'-'||hex(randomblob(2))||'-4'||substr(hex(randomblob(2)),2)||'-a'||substr(hex(randomblob(2)),2)||'-'||hex(randomblob(6)))),
  user_id text not null references users(id) on delete cascade,
  title text not null check (length(title) between 1 and 300),
  author text, isbn text,
  legal_url text check (legal_url like 'https://%'),
  cover text check (length(cover) <= 1000 and (cover like 'https://covers.openlibrary.org/%' or cover like 'https://books.google.com/%')),
  genre text check (genre in ('fiction','classic','fantasy','scifi','detective','thriller','romance','historical','poetry','children','horror','biography','selfhelp','business','psychology','science','history','other')),
  status text not null default 'planned' check (status in ('planned','reading','finished','dropped','owned')),
  rating real check (rating between 0.5 and 5 and rating * 2 = cast(rating * 2 as integer)),
  started_on text, finished_on text,
  created_at text not null default (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  unique (id, user_id)
);
create index books_user on books(user_id);
create table notes (
  id text primary key default (lower(hex(randomblob(4))||'-'||hex(randomblob(2))||'-4'||substr(hex(randomblob(2)),2)||'-a'||substr(hex(randomblob(2)),2)||'-'||hex(randomblob(6)))),
  user_id text not null, book_id text not null,
  kind text not null default 'note' check (kind in ('note','quote')),
  body text not null check (length(body) between 1 and 5000),
  created_at text not null default (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  foreign key (book_id, user_id) references books(id, user_id) on delete cascade
);
create index notes_user on notes(user_id);
create table book_photos (
  book_id text primary key, user_id text not null,
  data text not null check (data like 'data:image/jpeg;base64,%' and length(data) <= 90000),
  updated_at text not null default (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  foreign key (book_id, user_id) references books(id, user_id) on delete cascade
);
create table friendships (
  requester_id text not null references users(id) on delete cascade,
  addressee_id text not null references users(id) on delete cascade,
  accepted integer not null default 0 check (accepted in (0,1)),
  kind text not null default 'friend' check (kind in ('friend','acquaintance')),
  created_at text not null default (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  primary key (requester_id, addressee_id),
  check (requester_id <> addressee_id)
);
create table recommendations (
  id text primary key default (lower(hex(randomblob(4))||'-'||hex(randomblob(2))||'-4'||substr(hex(randomblob(2)),2)||'-a'||substr(hex(randomblob(2)),2)||'-'||hex(randomblob(6)))),
  from_id text not null references users(id) on delete cascade,
  to_id text not null references users(id) on delete cascade,
  title text not null check (length(title) between 1 and 300),
  author text,
  message text check (length(message) <= 1000),
  created_at text not null default (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
create table clubs (
  id text primary key default (lower(hex(randomblob(4))||'-'||hex(randomblob(2))||'-4'||substr(hex(randomblob(2)),2)||'-a'||substr(hex(randomblob(2)),2)||'-'||hex(randomblob(6)))),
  owner_id text not null references users(id) on delete cascade,
  name text not null check (length(name) between 1 and 80),
  invite_code text not null unique default (lower(hex(randomblob(4))||'-'||hex(randomblob(2))||'-4'||substr(hex(randomblob(2)),2)||'-a'||substr(hex(randomblob(2)),2)||'-'||hex(randomblob(6)))),
  book text check (length(book) between 1 and 300),
  meet_at text,
  created_at text not null default (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
create table club_members (
  club_id text not null references clubs(id) on delete cascade,
  user_id text not null references users(id) on delete cascade,
  progress integer not null default 0 check (progress between 0 and 100),
  joined_at text not null default (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  primary key (club_id, user_id)
);
create trigger clubs_owner_member after insert on clubs begin
  insert into club_members (club_id, user_id) values (new.id, new.owner_id);
end;
create trigger clubs_new_book after update of book on clubs when new.book is not old.book begin
  update club_members set progress = 0 where club_id = new.id;
end;
create table club_posts (
  id text primary key default (lower(hex(randomblob(4))||'-'||hex(randomblob(2))||'-4'||substr(hex(randomblob(2)),2)||'-a'||substr(hex(randomblob(2)),2)||'-'||hex(randomblob(6)))),
  club_id text not null references clubs(id) on delete cascade,
  user_id text not null references users(id) on delete cascade,
  body text not null check (length(body) between 1 and 5000),
  is_spoiler integer not null default 0 check (is_spoiler in (0,1)),
  created_at text not null default (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
create table sharing (
  user_id text primary key references users(id) on delete cascade,
  counts integer not null default 0 check (counts in (0,1)),
  ratings integer not null default 0 check (ratings in (0,1)),
  shelf text not null default 'private' check (shelf in ('all','friends','private'))
);
create table reviews (
  book_id text primary key, user_id text not null,
  title text not null check (length(title) between 1 and 300),
  author text,
  body text not null check (length(body) between 1 and 1000),
  created_at text not null default (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  foreign key (book_id, user_id) references books(id, user_id) on delete cascade
);
create table offers (
  book_id text primary key, user_id text not null,
  kind text not null check (kind in ('give','swap','sell')),
  price text check (length(price) between 1 and 20),
  title text not null check (length(title) between 1 and 300),
  author text check (length(author) <= 300),
  cover text check (length(cover) <= 1000 and (cover like 'https://covers.openlibrary.org/%' or cover like 'https://books.google.com/%')),
  name text not null check (length(name) between 1 and 60),
  lang text not null check (lang in ('uk','pl','en','ru','de','fr','be','cs','es','it','other')),
  country text not null check (country glob '[A-Z][A-Z]'),
  city text check (length(city) between 1 and 60),
  everyone integer not null default 0 check (everyone in (0,1)),
  condition text not null default 'good' check (condition in ('new','like_new','good','worn')),
  note text check (length(note) between 1 and 200),
  reserved integer not null default 0 check (reserved in (0,1)),
  created_at text not null default (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  foreign key (book_id, user_id) references books(id, user_id) on delete cascade
);
create table offer_requests (
  book_id text not null references offers(book_id) on delete cascade,
  from_id text not null references users(id) on delete cascade,
  name text not null check (length(name) between 1 and 60),
  accepted integer not null default 0 check (accepted in (0,1)),
  created_at text not null default (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  primary key (book_id, from_id)
);
create table offer_contacts (
  book_id text primary key references offers(book_id) on delete cascade,
  user_id text not null references users(id) on delete cascade,
  contact text not null check (length(contact) between 1 and 100)
);
create table offer_photos (
  book_id text primary key references offers(book_id) on delete cascade,
  user_id text not null references users(id) on delete cascade,
  data text not null check (data like 'data:image/jpeg;base64,%' and length(data) <= 90000)
);
create table offer_messages (
  id text primary key default (lower(hex(randomblob(4))||'-'||hex(randomblob(2))||'-4'||substr(hex(randomblob(2)),2)||'-a'||substr(hex(randomblob(2)),2)||'-'||hex(randomblob(6)))),
  book_id text not null, from_id text not null,
  author_id text not null references users(id) on delete cascade,
  body text not null check (length(body) between 1 and 1000),
  created_at text not null default (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  foreign key (book_id, from_id) references offer_requests(book_id, from_id) on delete cascade
);
create table push_subscriptions (
  endpoint text primary key check (length(endpoint) <= 1000 and endpoint like 'https://%'),
  user_id text not null references users(id) on delete cascade,
  p256dh text not null check (length(p256dh) between 1 and 200),
  auth text not null check (length(auth) between 1 and 100),
  locale text not null check (locale in ('uk','pl','en','ru','de','fr')),
  created_at text not null default (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
create table translation_cache (
  source_hash text not null, target_lang text not null, translated text not null,
  created_at text not null default (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  primary key (source_hash, target_lang)
);
create table feedback (
  id text primary key default (lower(hex(randomblob(4))||'-'||hex(randomblob(2))||'-4'||substr(hex(randomblob(2)),2)||'-a'||substr(hex(randomblob(2)),2)||'-'||hex(randomblob(6)))),
  user_id text not null references users(id) on delete cascade,
  body text not null check (length(trim(body)) between 1 and 2000),
  locale text not null check (locale in ('uk','pl','en','ru','de','fr')),
  created_at text not null default (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
create trigger limit_feedback before insert on feedback
when (select count(*) from feedback where user_id = new.user_id and created_at > strftime('%Y-%m-%dT%H:%M:%fZ','now','-1 day')) >= 10
begin
  select raise(abort, 'too many messages');
end;
