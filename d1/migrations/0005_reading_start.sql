-- The reader says the book was begun on the day of its first mark, so that day's pages count from zero.
alter table reading_log add column fresh integer not null default 0 check (fresh in (0,1));
