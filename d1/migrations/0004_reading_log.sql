-- Where the reader stopped, one row per book and day. Private: only its owner ever reads it.
create table reading_log (
  book_id text not null,
  user_id text not null,
  day text not null check (length(day) = 10),
  pos integer not null check (pos >= 0),
  total integer not null check (total between 1 and 10000),
  unit text not null default 'page' check (unit in ('page','percent')),
  created_at text not null default (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  primary key (book_id, day),
  check (pos <= total),
  foreign key (book_id, user_id) references books(id, user_id) on delete cascade
);
create index reading_log_user on reading_log(user_id);
