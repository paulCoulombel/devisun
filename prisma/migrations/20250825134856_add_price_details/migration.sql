/*
  Warnings:

  - Added the required column `cablePrice` to the `FrozenQuickQuote` table without a default value. This is not possible if the table is not empty.
  - Added the required column `fuseBoxPrice` to the `FrozenQuickQuote` table without a default value. This is not possible if the table is not empty.
  - Added the required column `laborPrice` to the `FrozenQuickQuote` table without a default value. This is not possible if the table is not empty.
  - Added the required column `otherPrice` to the `FrozenQuickQuote` table without a default value. This is not possible if the table is not empty.
  - Added the required column `pvArrayPrice` to the `FrozenQuickQuote` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "FrozenQuickQuote" ADD COLUMN     "cablePrice" DOUBLE PRECISION NOT NULL,
ADD COLUMN     "fuseBoxPrice" DOUBLE PRECISION NOT NULL,
ADD COLUMN     "laborPrice" DOUBLE PRECISION NOT NULL,
ADD COLUMN     "otherPrice" DOUBLE PRECISION NOT NULL,
ADD COLUMN     "pvArrayPrice" DOUBLE PRECISION NOT NULL;
