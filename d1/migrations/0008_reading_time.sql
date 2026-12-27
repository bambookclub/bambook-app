-- Minutes the reader has timed for a book; they go with the book.
alter table books add column minutes integer not null default 0 check (minutes between 0 and 1000000);
