-- A friend's answer to a finished book: one mark and a few words, seen by the two of them only.
create table reactions (
  book_id text not null references books(id) on delete cascade,
  from_id text not null references users(id) on delete cascade,
  mark text check (mark in ('love','bravo','fire','tears','think')),
  body text check (length(body) between 1 and 300),
  created_at text not null default (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  primary key (book_id, from_id),
  check (mark is not null or body is not null)
);
create index reactions_from on reactions(from_id);
