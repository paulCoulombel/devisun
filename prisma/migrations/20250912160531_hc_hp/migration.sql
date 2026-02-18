/*
  Warnings:

  - You are about to drop the column `individualElectricityPrice` on the `FrozenQuickQuote` table. All the data in the column will be lost.
  - The `proportionProductionConsumed` column on the `FrozenQuickQuote` table would be dropped and recreated. This will lead to data loss if there is data in the column.
  - The `proportionConsumptionProduced` column on the `FrozenQuickQuote` table would be dropped and recreated. This will lead to data loss if there is data in the column.
  - You are about to drop the column `individualElectricityPrice` on the `QuickQuote` table. All the data in the column will be lost.
  - Added the required column `lastActivationDate` to the `Guest` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "public"."FrozenQuickQuote" DROP COLUMN "individualElectricityPrice",
ADD COLUMN     "proportionConsumptionBought" JSONB,
ADD COLUMN     "proportionProductionLost" JSONB,
DROP COLUMN "proportionProductionConsumed",
ADD COLUMN     "proportionProductionConsumed" JSONB,
DROP COLUMN "proportionConsumptionProduced",
ADD COLUMN     "proportionConsumptionProduced" JSONB;

-- AlterTable
ALTER TABLE "public"."Guest" ADD COLUMN     "individualElectricityPrice" JSONB,
ADD COLUMN     "lastActivationDate" TIMESTAMP(3) NOT NULL;

-- AlterTable
ALTER TABLE "public"."QuickQuote" DROP COLUMN "individualElectricityPrice";
