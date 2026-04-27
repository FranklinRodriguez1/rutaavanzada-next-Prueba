-- Drop the old one-to-one owner setup and switch Company to a reusable owner relation.
ALTER TABLE "Company" DROP CONSTRAINT IF EXISTS "Company_userId_fkey";
ALTER TABLE "Company" DROP CONSTRAINT IF EXISTS "Company_userId_key";

ALTER TABLE "Company" RENAME COLUMN "userId" TO "ownerId";
ALTER TABLE "Company" ALTER COLUMN "ownerId" DROP NOT NULL;

ALTER TABLE "Company"
  ADD COLUMN IF NOT EXISTS "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  ADD COLUMN IF NOT EXISTS "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;

ALTER TABLE "Company"
  ADD CONSTRAINT "Company_ownerId_fkey"
  FOREIGN KEY ("ownerId") REFERENCES "User"("id")
  ON DELETE SET NULL ON UPDATE CASCADE;

CREATE INDEX IF NOT EXISTS "Company_ownerId_idx" ON "Company"("ownerId");
