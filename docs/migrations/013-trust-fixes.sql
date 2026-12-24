-- Trust fixes: additive migration; back up database/media before applying.
-- Compatible with PostgreSQL and H2 demo PostgreSQL mode.
ALTER TABLE businesses ADD COLUMN IF NOT EXISTS rejection_reason VARCHAR(500);
-- Existing rows remain NULL: earlier reasons were kept only in the audit log and are not copied.
--
-- Read-only check for accounts whose e-mail differs only in capital letters (never delete them automatically):
--   SELECT lower(email), count(*), min(id), max(id) FROM users GROUP BY lower(email) HAVING count(*) > 1;
-- Optional on PostgreSQL, only once that query returns no rows:
--   CREATE UNIQUE INDEX IF NOT EXISTS uq_users_email_lower ON users (lower(email));
