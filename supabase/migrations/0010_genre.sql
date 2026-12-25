-- A book's genre, one of a fixed list. Row Level Security on public.books already covers it.
alter table public.books add column if not exists genre text
  check (genre in ('fiction','classic','fantasy','scifi','detective','thriller','romance','historical','poetry','children','horror','biography','selfhelp','business','psychology','science','history','other'));
