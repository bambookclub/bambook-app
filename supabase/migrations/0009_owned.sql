-- A book a reader only offers in "Swap" and has not put in the diary. It stays off the diary shelves.
alter table public.books drop constraint books_status_check;
alter table public.books add constraint books_status_check check (status in ('planned','reading','finished','dropped','owned'));
