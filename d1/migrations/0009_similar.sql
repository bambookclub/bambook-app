-- "Readers with a taste like yours": nobody is shown until they answer yes. Empty means not asked yet.
alter table sharing add column similar integer check (similar in (0,1));
