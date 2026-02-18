/*
  Warnings:

  - You are about to drop the column `isConsumptionReal` on the `Guest` table. All the data in the column will be lost.
  - Added the required column `consumptionCounterWithWeight` to the `Guest` table without a default value. This is not possible if the table is not empty.
  - Added the required column `daysWithNoConsumptionCount` to the `Guest` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "public"."Guest" DROP COLUMN "isConsumptionReal",
ADD COLUMN     "consumptionCounterWithWeight" DOUBLE PRECISION NOT NULL,
ADD COLUMN     "daysWithNoConsumptionCount" DOUBLE PRECISION NOT NULL;
