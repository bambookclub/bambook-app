-- A finished book's number of pages: from a catalogue, and the reader can put it right.
alter table books add column pages integer check (pages between 1 and 20000);
