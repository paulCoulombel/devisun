/*
  Warnings:

  - You are about to drop the `Consent` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE "public"."Consent" DROP CONSTRAINT "Consent_guestInvitationId_fkey";

-- DropForeignKey
ALTER TABLE "public"."Consent" DROP CONSTRAINT "Consent_organizationId_fkey";

-- DropForeignKey
ALTER TABLE "public"."Consent" DROP CONSTRAINT "Consent_usagePointId_fkey";

-- DropTable
DROP TABLE "public"."Consent";

-- CreateTable
CREATE TABLE "public"."DataConnectConsent" (
    "state" TEXT NOT NULL,
    "consentDuration" TEXT NOT NULL,
    "isActive" BOOLEAN NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "consentedAt" TIMESTAMP(3),
    "usagePointId" TEXT,
    "organizationId" TEXT NOT NULL,
    "guestInvitationId" TEXT NOT NULL,

    CONSTRAINT "DataConnectConsent_pkey" PRIMARY KEY ("state")
);

-- CreateTable
CREATE TABLE "public"."DataConsoElecConsent" (
    "state" TEXT NOT NULL,
    "consentDuration" TEXT NOT NULL,
    "isActive" BOOLEAN NOT NULL,
    "createdAndConsentedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "usagePointId" TEXT[],
    "organizationId" TEXT NOT NULL,
    "guestInvitationId" TEXT NOT NULL,
    "isProfessional" BOOLEAN NOT NULL,
    "firstName" TEXT NOT NULL,
    "lastName" TEXT NOT NULL,
    "streetAddress" TEXT NOT NULL,
    "postalCode" TEXT NOT NULL,
    "city" TEXT NOT NULL,
    "signature" BYTEA NOT NULL,
    "gender" TEXT NOT NULL,
    "phone" TEXT,
    "email" TEXT,
    "siret" TEXT,
    "typeOfEntity" TEXT,
    "companyName" TEXT,
    "socialDenomination" TEXT,
    "isAuthorized" BOOLEAN,

    CONSTRAINT "DataConsoElecConsent_pkey" PRIMARY KEY ("state")
);

-- CreateTable
CREATE TABLE "public"."_DataConsoElecConsentToGuest" (
    "A" TEXT NOT NULL,
    "B" TEXT NOT NULL,

    CONSTRAINT "_DataConsoElecConsentToGuest_AB_pkey" PRIMARY KEY ("A","B")
);

-- CreateIndex
CREATE UNIQUE INDEX "DataConnectConsent_guestInvitationId_key" ON "public"."DataConnectConsent"("guestInvitationId");

-- CreateIndex
CREATE INDEX "DataConnectConsent_organizationId_idx" ON "public"."DataConnectConsent"("organizationId");

-- CreateIndex
CREATE UNIQUE INDEX "DataConsoElecConsent_guestInvitationId_key" ON "public"."DataConsoElecConsent"("guestInvitationId");

-- CreateIndex
CREATE INDEX "DataConsoElecConsent_organizationId_idx" ON "public"."DataConsoElecConsent"("organizationId");

-- CreateIndex
CREATE INDEX "_DataConsoElecConsentToGuest_B_index" ON "public"."_DataConsoElecConsentToGuest"("B");

-- AddForeignKey
ALTER TABLE "public"."DataConnectConsent" ADD CONSTRAINT "DataConnectConsent_usagePointId_fkey" FOREIGN KEY ("usagePointId") REFERENCES "public"."Guest"("usagePointId") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."DataConnectConsent" ADD CONSTRAINT "DataConnectConsent_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "public"."Organization"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."DataConnectConsent" ADD CONSTRAINT "DataConnectConsent_guestInvitationId_fkey" FOREIGN KEY ("guestInvitationId") REFERENCES "public"."GuestInvitation"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."DataConsoElecConsent" ADD CONSTRAINT "DataConsoElecConsent_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "public"."Organization"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."DataConsoElecConsent" ADD CONSTRAINT "DataConsoElecConsent_guestInvitationId_fkey" FOREIGN KEY ("guestInvitationId") REFERENCES "public"."GuestInvitation"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."_DataConsoElecConsentToGuest" ADD CONSTRAINT "_DataConsoElecConsentToGuest_A_fkey" FOREIGN KEY ("A") REFERENCES "public"."DataConsoElecConsent"("state") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."_DataConsoElecConsentToGuest" ADD CONSTRAINT "_DataConsoElecConsentToGuest_B_fkey" FOREIGN KEY ("B") REFERENCES "public"."Guest"("usagePointId") ON DELETE CASCADE ON UPDATE CASCADE;
