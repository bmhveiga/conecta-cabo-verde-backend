-- Development 06 additive migration; back up database/media before applying.
-- Compatible with PostgreSQL and H2 demo PostgreSQL mode.
ALTER TABLE businesses ADD COLUMN IF NOT EXISTS map_visibility VARCHAR(16);
ALTER TABLE businesses ADD COLUMN IF NOT EXISTS map_latitude DOUBLE PRECISION;
ALTER TABLE businesses ADD COLUMN IF NOT EXISTS map_longitude DOUBLE PRECISION;
-- Older rows remain NULL. No automatic publication, backfill or deletion.
