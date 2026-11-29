-- Seed data: insert the three GIKI padel courts.
-- Run AFTER 001_init.sql in the Supabase SQL editor.

insert into courts (name) values
  ('Court 1'),
  ('Court 2'),
  ('Court 3')
on conflict (name) do nothing;
