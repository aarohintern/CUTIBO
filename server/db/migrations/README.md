Database changes after the first schema go here as separate files, so we never edit the same file.
Name them `NNN_initials_what.sql` (e.g. `002_aiswarya_product_tags.sql`). Write them so they are safe to run twice
(`CREATE TABLE IF NOT EXISTS`, `ALTER TABLE ... ADD COLUMN IF NOT EXISTS`). Run them with `npm run migrate`.
