-- Cover picture of a book: only an address at one of the two catalogues the search uses.
alter table public.books add column cover text
  check (char_length(cover) <= 1000 and cover ~ '^https://(covers\.openlibrary\.org|books\.google\.com)/');
