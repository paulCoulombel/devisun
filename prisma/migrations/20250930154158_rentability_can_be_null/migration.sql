-- AlterTable
ALTER TABLE "public"."FrozenQuickQuote" ALTER COLUMN "excessResellingRentabilityMonths" DROP NOT NULL,
ALTER COLUMN "selfSubsistenceRentabilityMonths" DROP NOT NULL;
