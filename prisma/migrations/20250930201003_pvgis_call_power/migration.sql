/*
  Warnings:

  - Added the required column `installationPowerForPvgisProduction` to the `QuickQuote` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "public"."QuickQuote" ADD COLUMN     "installationPowerForPvgisProduction" DOUBLE PRECISION NOT NULL;
