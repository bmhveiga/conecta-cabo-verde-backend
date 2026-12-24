-- Existing H2 demo databases used the two-value native enum.
-- Existing records and identifiers remain unchanged; new databases are created by Hibernate.
ALTER TABLE IF EXISTS users ALTER COLUMN role SET DATA TYPE ENUM('ADMIN', 'BUSINESS_OWNER', 'USER', 'MODERATOR', 'SUPER_ADMIN');
