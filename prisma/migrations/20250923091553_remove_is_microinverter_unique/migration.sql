/*
  Warnings:

  - You are about to drop the column `number` on the `ChosenInverter` table. All the data in the column will be lost.
  - You are about to drop the column `microInverter` on the `DataInverter` table. All the data in the column will be lost.
  - You are about to drop the column `customerUsagePointId` on the `FrozenQuickQuote` table. All the data in the column will be lost.
  - You are about to drop the column `wantedCoefficientsPower` on the `FrozenQuickQuote` table. All the data in the column will be lost.
  - You are about to drop the column `wantedCoefficientsQuality` on the `FrozenQuickQuote` table. All the data in the column will be lost.
  - You are about to drop the column `wantedCoefficientsSavingMoney` on the `FrozenQuickQuote` table. All the data in the column will be lost.
  - You are about to drop the column `microInverter` on the `GlobalDataInverter` table. All the data in the column will be lost.
  - You are about to drop the column `lastActivationDate` on the `Guest` table. All the data in the column will be lost.
  - You are about to drop the column `customerUsagePointId` on the `QuickQuote` table. All the data in the column will be lost.
  - You are about to drop the column `wantedCoefficientsPower` on the `QuickQuote` table. All the data in the column will be lost.
  - You are about to drop the column `wantedCoefficientsQuality` on the `QuickQuote` table. All the data in the column will be lost.
  - You are about to drop the column `wantedCoefficientsSavingMoney` on the `QuickQuote` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[organizationId,model,label]` on the table `DataInverter` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[model,label]` on the table `GlobalDataInverter` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `count` to the `ChosenInverter` table without a default value. This is not possible if the table is not empty.
  - Added the required column `isMicroInverter` to the `DataInverter` table without a default value. This is not possible if the table is not empty.
  - Added the required column `inverterWantedCoefficientsPower` to the `FrozenQuickQuote` table without a default value. This is not possible if the table is not empty.
  - Added the required column `inverterWantedCoefficientsQuality` to the `FrozenQuickQuote` table without a default value. This is not possible if the table is not empty.
  - Added the required column `inverterWantedCoefficientsSavingMoney` to the `FrozenQuickQuote` table without a default value. This is not possible if the table is not empty.
  - Added the required column `isAutomaticChoiceForInverters` to the `FrozenQuickQuote` table without a default value. This is not possible if the table is not empty.
  - Added the required column `manuallyEnteredUsagePointId` to the `FrozenQuickQuote` table without a default value. This is not possible if the table is not empty.
  - Added the required column `panelWantedCoefficientsPower` to the `FrozenQuickQuote` table without a default value. This is not possible if the table is not empty.
  - Added the required column `panelWantedCoefficientsQuality` to the `FrozenQuickQuote` table without a default value. This is not possible if the table is not empty.
  - Added the required column `panelWantedCoefficientsSavingMoney` to the `FrozenQuickQuote` table without a default value. This is not possible if the table is not empty.
  - Added the required column `isMicroInverter` to the `GlobalDataInverter` table without a default value. This is not possible if the table is not empty.
  - Added the required column `inverterWantedCoefficientsPower` to the `QuickQuote` table without a default value. This is not possible if the table is not empty.
  - Added the required column `inverterWantedCoefficientsQuality` to the `QuickQuote` table without a default value. This is not possible if the table is not empty.
  - Added the required column `inverterWantedCoefficientsSavingMoney` to the `QuickQuote` table without a default value. This is not possible if the table is not empty.
  - Added the required column `manuallyEnteredUsagePointId` to the `QuickQuote` table without a default value. This is not possible if the table is not empty.
  - Added the required column `panelWantedCoefficientsPower` to the `QuickQuote` table without a default value. This is not possible if the table is not empty.
  - Added the required column `panelWantedCoefficientsQuality` to the `QuickQuote` table without a default value. This is not possible if the table is not empty.
  - Added the required column `panelWantedCoefficientsSavingMoney` to the `QuickQuote` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "public"."FrozenQuickQuote" DROP CONSTRAINT "FrozenQuickQuote_customerUsagePointId_fkey";

-- DropForeignKey
ALTER TABLE "public"."QuickQuote" DROP CONSTRAINT "QuickQuote_chosenPanelId_fkey";

-- DropForeignKey
ALTER TABLE "public"."QuickQuote" DROP CONSTRAINT "QuickQuote_customerUsagePointId_fkey";

-- DropIndex
DROP INDEX "public"."DataInverter_organizationId_model_label_microInverter_key";

-- DropIndex
DROP INDEX "public"."GlobalDataInverter_model_label_microInverter_key";

-- AlterTable
ALTER TABLE "public"."ChosenInverter" DROP COLUMN "number",
ADD COLUMN     "count" INTEGER NOT NULL;

-- AlterTable
ALTER TABLE "public"."DataInverter" DROP COLUMN "microInverter",
ADD COLUMN     "isMicroInverter" BOOLEAN NOT NULL;

-- AlterTable
ALTER TABLE "public"."FrozenQuickQuote" DROP COLUMN "customerUsagePointId",
DROP COLUMN "wantedCoefficientsPower",
DROP COLUMN "wantedCoefficientsQuality",
DROP COLUMN "wantedCoefficientsSavingMoney",
ADD COLUMN     "inverterWantedCoefficientsPower" DOUBLE PRECISION NOT NULL,
ADD COLUMN     "inverterWantedCoefficientsQuality" DOUBLE PRECISION NOT NULL,
ADD COLUMN     "inverterWantedCoefficientsSavingMoney" DOUBLE PRECISION NOT NULL,
ADD COLUMN     "isAutomaticChoiceForInverters" BOOLEAN NOT NULL,
ADD COLUMN     "isAutomaticChoiceForPanels" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN     "manuallyEnteredUsagePointId" TEXT NOT NULL,
ADD COLUMN     "panelWantedCoefficientsPower" DOUBLE PRECISION NOT NULL,
ADD COLUMN     "panelWantedCoefficientsQuality" DOUBLE PRECISION NOT NULL,
ADD COLUMN     "panelWantedCoefficientsSavingMoney" DOUBLE PRECISION NOT NULL,
ALTER COLUMN "usagePointId" DROP NOT NULL;

-- AlterTable
ALTER TABLE "public"."GlobalDataInverter" DROP COLUMN "microInverter",
ADD COLUMN     "isMicroInverter" BOOLEAN NOT NULL;

-- AlterTable
ALTER TABLE "public"."Guest" DROP COLUMN "lastActivationDate";

-- AlterTable
ALTER TABLE "public"."QuickQuote" DROP COLUMN "customerUsagePointId",
DROP COLUMN "wantedCoefficientsPower",
DROP COLUMN "wantedCoefficientsQuality",
DROP COLUMN "wantedCoefficientsSavingMoney",
ADD COLUMN     "chosenPanelCountPerSurface" INTEGER[],
ADD COLUMN     "chosenPanelOrientationPerSurface" TEXT[],
ADD COLUMN     "inverterWantedCoefficientsPower" DOUBLE PRECISION NOT NULL,
ADD COLUMN     "inverterWantedCoefficientsQuality" DOUBLE PRECISION NOT NULL,
ADD COLUMN     "inverterWantedCoefficientsSavingMoney" DOUBLE PRECISION NOT NULL,
ADD COLUMN     "isAutomaticChoiceForInverters" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN     "isAutomaticChoiceForPanels" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN     "manuallyEnteredUsagePointId" TEXT NOT NULL,
ADD COLUMN     "panelWantedCoefficientsPower" DOUBLE PRECISION NOT NULL,
ADD COLUMN     "panelWantedCoefficientsQuality" DOUBLE PRECISION NOT NULL,
ADD COLUMN     "panelWantedCoefficientsSavingMoney" DOUBLE PRECISION NOT NULL,
ALTER COLUMN "chosenPanelId" DROP NOT NULL,
ALTER COLUMN "usagePointId" DROP NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "DataInverter_organizationId_model_label_key" ON "public"."DataInverter"("organizationId", "model", "label");

-- CreateIndex
CREATE UNIQUE INDEX "GlobalDataInverter_model_label_key" ON "public"."GlobalDataInverter"("model", "label");

-- AddForeignKey
ALTER TABLE "public"."QuickQuote" ADD CONSTRAINT "QuickQuote_chosenPanelId_fkey" FOREIGN KEY ("chosenPanelId") REFERENCES "public"."DataPanel"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."QuickQuote" ADD CONSTRAINT "QuickQuote_usagePointId_fkey" FOREIGN KEY ("usagePointId") REFERENCES "public"."Guest"("usagePointId") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."FrozenQuickQuote" ADD CONSTRAINT "FrozenQuickQuote_usagePointId_fkey" FOREIGN KEY ("usagePointId") REFERENCES "public"."Guest"("usagePointId") ON DELETE SET NULL ON UPDATE CASCADE;
