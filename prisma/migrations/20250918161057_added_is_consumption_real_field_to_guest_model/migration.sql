/*
  Warnings:

  - Made the column `hourlyConsumption` on table `Guest` required. This step will fail if there are existing NULL values in that column.

*/
-- AlterTable
ALTER TABLE "public"."Guest" ADD COLUMN     "isConsumptionReal" BOOLEAN NOT NULL DEFAULT false,
ALTER COLUMN "hourlyConsumption" SET NOT NULL;
