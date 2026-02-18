/*
  Warnings:

  - You are about to drop the column `inverterWantedCoefficientsPower` on the `FrozenQuickQuote` table. All the data in the column will be lost.
  - You are about to drop the column `inverterWantedCoefficientsPower` on the `QuickQuote` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "public"."FrozenQuickQuote" DROP COLUMN "inverterWantedCoefficientsPower";

-- AlterTable
ALTER TABLE "public"."QuickQuote" DROP COLUMN "inverterWantedCoefficientsPower";
