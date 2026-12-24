-- Run once, on the master only, on databases created before this column existed.
-- Replication copies the change to the slaves.
ALTER TABLE users ADD COLUMN ISACTIVE TINYINT(1) NOT NULL DEFAULT 1 AFTER ROLE;
