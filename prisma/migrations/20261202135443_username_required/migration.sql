-- Give any user without a username one first, so the column can be required:
-- "cook-" plus the start of their id, e.g. cook-k3j9x2ab
UPDATE "user" SET "username" = 'cook-' || lower(substr("id", 1, 8)) WHERE "username" IS NULL;

-- AlterTable
ALTER TABLE "user" ALTER COLUMN "username" SET NOT NULL;
