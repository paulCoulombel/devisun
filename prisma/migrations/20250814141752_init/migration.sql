-- CreateEnum
CREATE TYPE "Role" AS ENUM ('ADMIN', 'SUPERUSER', 'USER');

-- CreateTable
CREATE TABLE "Organization" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "latitudeWorkshop" DOUBLE PRECISION NOT NULL DEFAULT 48.21220535923881,
    "longitudeWorkshop" DOUBLE PRECISION NOT NULL DEFAULT -2.071089993599961,
    "complianceCertificateFixedPrice" INTEGER NOT NULL,
    "pricePerMeterDCCable" DOUBLE PRECISION NOT NULL,
    "timePerStringDCCable" INTEGER NOT NULL,
    "timePerMicroInverterDCCable" INTEGER NOT NULL,
    "designOfficePrice" DOUBLE PRECISION NOT NULL,
    "distanceMinEdgePanel" DOUBLE PRECISION NOT NULL,
    "distanceBetween2Panels" DOUBLE PRECISION NOT NULL,
    "earthedSocketPrice" DOUBLE PRECISION NOT NULL,
    "fuseBoxConnectionPrice" DOUBLE PRECISION NOT NULL,
    "routePricePerKm" DOUBLE PRECISION NOT NULL,
    "groundBondPricePerPanel" DOUBLE PRECISION NOT NULL,
    "implementationPrice" DOUBLE PRECISION NOT NULL,
    "minutelyRateInEuro" DOUBLE PRECISION NOT NULL,
    "securityPricePerkWc" DOUBLE PRECISION NOT NULL,
    "sitePreparationPrice" DOUBLE PRECISION NOT NULL,
    "wasteManagementPrice" DOUBLE PRECISION NOT NULL,
    "maxAuthorizedPower" INTEGER NOT NULL,
    "annualElectricityPriceGrowth" DOUBLE PRECISION[],

    CONSTRAINT "Organization_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Guest" (
    "usagePointId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "firstName" TEXT,
    "lastName" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "phone" TEXT,
    "streetAddress" TEXT NOT NULL,
    "postalCode" TEXT NOT NULL,
    "city" TEXT NOT NULL,
    "country" TEXT NOT NULL,
    "longitude" DOUBLE PRECISION,
    "latitude" DOUBLE PRECISION,
    "hourlyConsumption" BYTEA,

    CONSTRAINT "Guest_pkey" PRIMARY KEY ("usagePointId")
);

-- CreateTable
CREATE TABLE "GuestInvitation" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "organizationId" TEXT NOT NULL,

    CONSTRAINT "GuestInvitation_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "GuestConsentVerificationToken" (
    "token" TEXT NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "guestUsagePointId" TEXT NOT NULL,
    "organizationId" TEXT NOT NULL,

    CONSTRAINT "GuestConsentVerificationToken_pkey" PRIMARY KEY ("token")
);

-- CreateTable
CREATE TABLE "Consent" (
    "state" TEXT NOT NULL,
    "consentDuration" TEXT NOT NULL,
    "isActive" BOOLEAN NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "consentedAt" TIMESTAMP(3),
    "usagePointId" TEXT,
    "organizationId" TEXT NOT NULL,
    "guestInvitationId" TEXT NOT NULL,

    CONSTRAINT "Consent_pkey" PRIMARY KEY ("state")
);

-- CreateTable
CREATE TABLE "User" (
    "id" TEXT NOT NULL,
    "firstName" TEXT NOT NULL,
    "lastName" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "password" TEXT,
    "role" "Role" NOT NULL DEFAULT 'USER',
    "organizationId" TEXT NOT NULL,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PasswordResetToken" (
    "token" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PasswordResetToken_pkey" PRIMARY KEY ("token")
);

-- CreateTable
CREATE TABLE "Structure" (
    "id" TEXT NOT NULL,
    "label" TEXT NOT NULL,
    "timePerMicro" INTEGER NOT NULL,
    "timePerPanel" INTEGER NOT NULL,
    "timePerInverter" INTEGER NOT NULL,
    "pricePerWc" DOUBLE PRECISION NOT NULL,
    "organizationId" TEXT NOT NULL,

    CONSTRAINT "Structure_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Rentability" (
    "id" TEXT NOT NULL,
    "electricityResellPricePerkWhForExcessResellingRentability" DOUBLE PRECISION NOT NULL,
    "electricityResellPricePerkWhForTotalResellingRentability" DOUBLE PRECISION NOT NULL,
    "powerMin" INTEGER NOT NULL,
    "powerMax" INTEGER NOT NULL,

    CONSTRAINT "Rentability_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "StateSubsidies" (
    "id" TEXT NOT NULL,
    "stateSubsidiesTotalReselling" DOUBLE PRECISION NOT NULL,
    "stateSubsidiesExcessReselling" DOUBLE PRECISION NOT NULL,
    "stateSubsidiesSelfSubsistence" DOUBLE PRECISION NOT NULL,
    "powerMin" INTEGER NOT NULL,
    "powerMax" INTEGER NOT NULL,

    CONSTRAINT "StateSubsidies_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "DataPanel" (
    "id" TEXT NOT NULL,
    "model" TEXT NOT NULL,
    "label" TEXT NOT NULL,
    "power" DOUBLE PRECISION NOT NULL,
    "xDimension" DOUBLE PRECISION NOT NULL,
    "yDimension" DOUBLE PRECISION NOT NULL,
    "price" DOUBLE PRECISION NOT NULL,
    "tension" DOUBLE PRECISION NOT NULL,
    "current" DOUBLE PRECISION NOT NULL,
    "yield" DOUBLE PRECISION NOT NULL,
    "bifacial" BOOLEAN NOT NULL,
    "weight" DOUBLE PRECISION NOT NULL,
    "materialGuarantee" INTEGER NOT NULL,
    "productionGuarantee" INTEGER NOT NULL,
    "mark" INTEGER NOT NULL,
    "organizationId" TEXT NOT NULL,

    CONSTRAINT "DataPanel_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "GlobalDataPanel" (
    "id" TEXT NOT NULL,
    "model" TEXT NOT NULL,
    "label" TEXT NOT NULL,
    "power" DOUBLE PRECISION NOT NULL,
    "xDimension" DOUBLE PRECISION NOT NULL,
    "yDimension" DOUBLE PRECISION NOT NULL,
    "tension" DOUBLE PRECISION NOT NULL,
    "current" DOUBLE PRECISION NOT NULL,
    "yield" DOUBLE PRECISION NOT NULL,
    "bifacial" BOOLEAN NOT NULL,
    "weight" DOUBLE PRECISION NOT NULL,
    "materialGuarantee" INTEGER NOT NULL,
    "productionGuarantee" INTEGER NOT NULL,

    CONSTRAINT "GlobalDataPanel_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "DataInverter" (
    "id" TEXT NOT NULL,
    "model" TEXT NOT NULL,
    "label" TEXT NOT NULL,
    "entry" INTEGER NOT NULL,
    "stringPerEntry" INTEGER NOT NULL,
    "currentMPP" DOUBLE PRECISION NOT NULL,
    "tensionMPPMin" DOUBLE PRECISION NOT NULL,
    "tensionMPPMax" DOUBLE PRECISION NOT NULL,
    "guarantee" INTEGER NOT NULL,
    "yield" DOUBLE PRECISION NOT NULL,
    "power" DOUBLE PRECISION NOT NULL,
    "price" DOUBLE PRECISION NOT NULL,
    "mark" INTEGER NOT NULL,
    "microInverter" BOOLEAN NOT NULL,
    "organizationId" TEXT NOT NULL,

    CONSTRAINT "DataInverter_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "GlobalDataInverter" (
    "id" TEXT NOT NULL,
    "model" TEXT NOT NULL,
    "label" TEXT NOT NULL,
    "entry" INTEGER NOT NULL,
    "stringPerEntry" INTEGER NOT NULL,
    "currentMPP" DOUBLE PRECISION NOT NULL,
    "tensionMPPMin" DOUBLE PRECISION NOT NULL,
    "tensionMPPMax" DOUBLE PRECISION NOT NULL,
    "guarantee" INTEGER NOT NULL,
    "yield" DOUBLE PRECISION NOT NULL,
    "power" DOUBLE PRECISION NOT NULL,
    "microInverter" BOOLEAN NOT NULL,

    CONSTRAINT "GlobalDataInverter_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CopperSectionsACCable" (
    "sectionMax" INTEGER NOT NULL,
    "sectionMin" INTEGER NOT NULL,
    "price" DOUBLE PRECISION NOT NULL,
    "timePerMeter" INTEGER NOT NULL,
    "sheathPricePerMeter" DOUBLE PRECISION NOT NULL,
    "organizationId" TEXT NOT NULL
);

-- CreateTable
CREATE TABLE "AluminumSectionsACCable" (
    "sectionMax" INTEGER NOT NULL,
    "sectionMin" INTEGER NOT NULL,
    "price" DOUBLE PRECISION NOT NULL,
    "timePerMeter" INTEGER NOT NULL,
    "sheathPricePerMeter" DOUBLE PRECISION NOT NULL,
    "organizationId" TEXT NOT NULL
);

-- CreateTable
CREATE TABLE "ComplianceCertificateVariablePrice" (
    "organizationId" TEXT NOT NULL,
    "powerMax" DOUBLE PRECISION NOT NULL,
    "powerMin" DOUBLE PRECISION NOT NULL,
    "price" DOUBLE PRECISION NOT NULL
);

-- CreateTable
CREATE TABLE "FuseBoxVariablePrice" (
    "organizationId" TEXT NOT NULL,
    "powerMax" INTEGER NOT NULL,
    "powerMin" INTEGER NOT NULL,
    "price" DOUBLE PRECISION NOT NULL,
    "timeOnSite" INTEGER NOT NULL,
    "timeOnWorkShop" INTEGER NOT NULL
);

-- CreateTable
CREATE TABLE "QuickQuote" (
    "id" TEXT NOT NULL,
    "chosenPanelId" TEXT NOT NULL,
    "cableDistance" INTEGER NOT NULL,
    "structureId" TEXT NOT NULL,
    "individualElectricityPrice" DOUBLE PRECISION NOT NULL,
    "drivingDistanceKilometers" DOUBLE PRECISION NOT NULL,
    "drivingTimeMinutes" INTEGER NOT NULL,
    "installationLatitude" DOUBLE PRECISION NOT NULL,
    "installationLongitude" DOUBLE PRECISION NOT NULL,
    "organizationId" TEXT NOT NULL,
    "creatorId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "wantedCoefficientsSavingMoney" DOUBLE PRECISION NOT NULL,
    "wantedCoefficientsQuality" DOUBLE PRECISION NOT NULL,
    "wantedCoefficientsPower" DOUBLE PRECISION NOT NULL,
    "powerLimit" DOUBLE PRECISION NOT NULL,
    "priceLimit" DOUBLE PRECISION,
    "batteryCapacityInkWh" DOUBLE PRECISION NOT NULL,
    "batteryPrice" DOUBLE PRECISION NOT NULL,
    "isVirtualBattery" BOOLEAN NOT NULL,
    "hourlyProduction" BYTEA NOT NULL,
    "isConsentGiven" BOOLEAN NOT NULL,
    "quickQuoteName" TEXT NOT NULL,
    "usagePointId" TEXT NOT NULL,
    "customerUsagePointId" TEXT,
    "bankLoan" INTEGER,
    "bankLoanDuration" INTEGER,
    "bankLoanRate" DOUBLE PRECISION,
    "showSelfSubsistenceRentability" BOOLEAN NOT NULL DEFAULT true,
    "showExcessResellingRentability" BOOLEAN NOT NULL DEFAULT true,
    "showTotalResellingRentability" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "QuickQuote_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ChosenInverter" (
    "quickQuoteId" TEXT NOT NULL,
    "inverterId" TEXT NOT NULL,
    "number" INTEGER NOT NULL,

    CONSTRAINT "ChosenInverter_pkey" PRIMARY KEY ("quickQuoteId","inverterId")
);

-- CreateTable
CREATE TABLE "Surface" (
    "id" TEXT NOT NULL,
    "quickQuoteId" TEXT NOT NULL,
    "slope" INTEGER NOT NULL,
    "orientation" INTEGER NOT NULL,
    "dimensionX" DOUBLE PRECISION NOT NULL,
    "dimensionY" DOUBLE PRECISION NOT NULL,

    CONSTRAINT "Surface_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Obstacle" (
    "id" TEXT NOT NULL,
    "surfaceId" TEXT NOT NULL,
    "offSetX" DOUBLE PRECISION NOT NULL,
    "offSetY" DOUBLE PRECISION NOT NULL,
    "width" DOUBLE PRECISION NOT NULL,
    "height" DOUBLE PRECISION NOT NULL,

    CONSTRAINT "Obstacle_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "FrozenObstacle" (
    "id" TEXT NOT NULL,
    "surfaceId" TEXT NOT NULL,
    "offSetX" DOUBLE PRECISION NOT NULL,
    "offSetY" DOUBLE PRECISION NOT NULL,
    "width" DOUBLE PRECISION NOT NULL,
    "height" DOUBLE PRECISION NOT NULL,

    CONSTRAINT "FrozenObstacle_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "FrozenSurface" (
    "id" TEXT NOT NULL,
    "frozenQuickQuoteId" TEXT NOT NULL,
    "slope" INTEGER NOT NULL,
    "surfaceOrientation" INTEGER NOT NULL,
    "dimensionX" DOUBLE PRECISION NOT NULL,
    "dimensionY" DOUBLE PRECISION NOT NULL,
    "layout" TEXT NOT NULL,
    "totalPowerOnSurface" DOUBLE PRECISION NOT NULL,
    "totalPriceOnSurface" DOUBLE PRECISION NOT NULL,
    "pricePerWc" DOUBLE PRECISION NOT NULL,
    "weightPerSquaredMeter" DOUBLE PRECISION NOT NULL,
    "panelNumberOnSurface" INTEGER NOT NULL,

    CONSTRAINT "FrozenSurface_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "FrozenQuickQuote" (
    "id" TEXT NOT NULL,
    "cableDistance" INTEGER NOT NULL,
    "structureLabel" TEXT NOT NULL,
    "chosenPanelModel" TEXT NOT NULL,
    "chosenPanelLabel" TEXT NOT NULL,
    "organizationId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL,
    "individualElectricityPrice" DOUBLE PRECISION NOT NULL,
    "batteryLevel" INTEGER[],
    "proportionProductionConsumed" INTEGER NOT NULL,
    "proportionConsumptionProduced" INTEGER NOT NULL,
    "batteryCapacityInkWh" DOUBLE PRECISION NOT NULL,
    "batteryPrice" DOUBLE PRECISION NOT NULL,
    "isVirtualBattery" BOOLEAN NOT NULL,
    "creatorName" TEXT NOT NULL,
    "inverterLabel" TEXT NOT NULL,
    "isMicroInverter" BOOLEAN NOT NULL,
    "inverterModels" TEXT[],
    "numberOfInverterModels" INTEGER[],
    "inverterTotalPrice" DOUBLE PRECISION NOT NULL,
    "wantedCoefficientsSavingMoney" DOUBLE PRECISION NOT NULL,
    "wantedCoefficientsQuality" DOUBLE PRECISION NOT NULL,
    "wantedCoefficientsPower" DOUBLE PRECISION NOT NULL,
    "totalPrice" DOUBLE PRECISION NOT NULL,
    "totalPower" DOUBLE PRECISION NOT NULL,
    "excessResellingRentabilityMonths" INTEGER NOT NULL,
    "excessResellingStateSubsidies" INTEGER NOT NULL,
    "totalResellingRentabilityMonths" INTEGER NOT NULL,
    "totalResellingStateSubsidies" INTEGER NOT NULL,
    "selfSubsistenceRentabilityMonths" INTEGER NOT NULL,
    "selfSubsistenceStateSubsidies" INTEGER NOT NULL,
    "isConsentGiven" BOOLEAN NOT NULL,
    "quickQuoteName" TEXT NOT NULL,
    "usagePointId" TEXT NOT NULL,
    "customerUsagePointId" TEXT,
    "bankLoan" INTEGER,
    "bankLoanDuration" INTEGER,
    "bankLoanRate" DOUBLE PRECISION,
    "showSelfSubsistenceRentability" BOOLEAN NOT NULL,
    "showExcessResellingRentability" BOOLEAN NOT NULL,
    "showTotalResellingRentability" BOOLEAN NOT NULL,
    "cumulativeIncomesNoLoanTotalReselling" DOUBLE PRECISION[],
    "cumulativeIncomesWithLoanTotalReselling" DOUBLE PRECISION[],
    "cumulativeIncomesNoLoanExcessReselling" DOUBLE PRECISION[],
    "cumulativeIncomesWithLoanExcessReselling" DOUBLE PRECISION[],
    "cumulativeIncomesNoLoanSelfSubsistence" DOUBLE PRECISION[],
    "cumulativeIncomesWithLoanSelfSubsistence" DOUBLE PRECISION[],

    CONSTRAINT "FrozenQuickQuote_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "FrozenConsumptionProductionAverage" (
    "id" TEXT NOT NULL,
    "frozenQuickQuoteId" TEXT NOT NULL,
    "month" TEXT NOT NULL,
    "day1" DOUBLE PRECISION[],
    "day2" DOUBLE PRECISION[],
    "day3" DOUBLE PRECISION[],
    "day4" DOUBLE PRECISION[],
    "day5" DOUBLE PRECISION[],
    "day6" DOUBLE PRECISION[],
    "day7" DOUBLE PRECISION[],
    "averageConsumption" DOUBLE PRECISION[],
    "averageProduction" DOUBLE PRECISION[],

    CONSTRAINT "FrozenConsumptionProductionAverage_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "FrozenMonthlyTotalConsumptionProduction" (
    "id" TEXT NOT NULL,
    "frozenQuickQuoteId" TEXT NOT NULL,
    "month" TEXT NOT NULL,
    "totalConsumption" DOUBLE PRECISION NOT NULL,
    "totalProduction" DOUBLE PRECISION NOT NULL,

    CONSTRAINT "FrozenMonthlyTotalConsumptionProduction_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Organization_name_key" ON "Organization"("name");

-- CreateIndex
CREATE INDEX "Consent_organizationId_idx" ON "Consent"("organizationId");

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- CreateIndex
CREATE UNIQUE INDEX "PasswordResetToken_email_token_key" ON "PasswordResetToken"("email", "token");

-- CreateIndex
CREATE UNIQUE INDEX "Structure_organizationId_label_key" ON "Structure"("organizationId", "label");

-- CreateIndex
CREATE UNIQUE INDEX "Rentability_powerMin_powerMax_key" ON "Rentability"("powerMin", "powerMax");

-- CreateIndex
CREATE UNIQUE INDEX "StateSubsidies_powerMin_powerMax_key" ON "StateSubsidies"("powerMin", "powerMax");

-- CreateIndex
CREATE UNIQUE INDEX "DataPanel_organizationId_model_label_key" ON "DataPanel"("organizationId", "model", "label");

-- CreateIndex
CREATE UNIQUE INDEX "GlobalDataPanel_model_label_key" ON "GlobalDataPanel"("model", "label");

-- CreateIndex
CREATE UNIQUE INDEX "DataInverter_organizationId_model_label_microInverter_key" ON "DataInverter"("organizationId", "model", "label", "microInverter");

-- CreateIndex
CREATE UNIQUE INDEX "GlobalDataInverter_model_label_microInverter_key" ON "GlobalDataInverter"("model", "label", "microInverter");

-- CreateIndex
CREATE UNIQUE INDEX "CopperSectionsACCable_organizationId_sectionMax_sectionMin_key" ON "CopperSectionsACCable"("organizationId", "sectionMax", "sectionMin");

-- CreateIndex
CREATE UNIQUE INDEX "AluminumSectionsACCable_organizationId_sectionMax_sectionMi_key" ON "AluminumSectionsACCable"("organizationId", "sectionMax", "sectionMin");

-- CreateIndex
CREATE UNIQUE INDEX "ComplianceCertificateVariablePrice_organizationId_powerMax__key" ON "ComplianceCertificateVariablePrice"("organizationId", "powerMax", "powerMin");

-- CreateIndex
CREATE UNIQUE INDEX "FuseBoxVariablePrice_organizationId_powerMax_powerMin_key" ON "FuseBoxVariablePrice"("organizationId", "powerMax", "powerMin");

-- AddForeignKey
ALTER TABLE "GuestInvitation" ADD CONSTRAINT "GuestInvitation_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "Organization"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "GuestConsentVerificationToken" ADD CONSTRAINT "GuestConsentVerificationToken_guestUsagePointId_fkey" FOREIGN KEY ("guestUsagePointId") REFERENCES "Guest"("usagePointId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "GuestConsentVerificationToken" ADD CONSTRAINT "GuestConsentVerificationToken_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "Organization"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Consent" ADD CONSTRAINT "Consent_usagePointId_fkey" FOREIGN KEY ("usagePointId") REFERENCES "Guest"("usagePointId") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Consent" ADD CONSTRAINT "Consent_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "Organization"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Consent" ADD CONSTRAINT "Consent_guestInvitationId_fkey" FOREIGN KEY ("guestInvitationId") REFERENCES "GuestInvitation"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "User" ADD CONSTRAINT "User_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "Organization"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Structure" ADD CONSTRAINT "Structure_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "Organization"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DataPanel" ADD CONSTRAINT "DataPanel_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "Organization"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DataInverter" ADD CONSTRAINT "DataInverter_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "Organization"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CopperSectionsACCable" ADD CONSTRAINT "CopperSectionsACCable_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "Organization"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AluminumSectionsACCable" ADD CONSTRAINT "AluminumSectionsACCable_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "Organization"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ComplianceCertificateVariablePrice" ADD CONSTRAINT "ComplianceCertificateVariablePrice_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "Organization"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FuseBoxVariablePrice" ADD CONSTRAINT "FuseBoxVariablePrice_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "Organization"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "QuickQuote" ADD CONSTRAINT "QuickQuote_chosenPanelId_fkey" FOREIGN KEY ("chosenPanelId") REFERENCES "DataPanel"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "QuickQuote" ADD CONSTRAINT "QuickQuote_structureId_fkey" FOREIGN KEY ("structureId") REFERENCES "Structure"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "QuickQuote" ADD CONSTRAINT "QuickQuote_creatorId_fkey" FOREIGN KEY ("creatorId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "QuickQuote" ADD CONSTRAINT "QuickQuote_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "Organization"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "QuickQuote" ADD CONSTRAINT "QuickQuote_customerUsagePointId_fkey" FOREIGN KEY ("customerUsagePointId") REFERENCES "Guest"("usagePointId") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ChosenInverter" ADD CONSTRAINT "ChosenInverter_quickQuoteId_fkey" FOREIGN KEY ("quickQuoteId") REFERENCES "QuickQuote"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ChosenInverter" ADD CONSTRAINT "ChosenInverter_inverterId_fkey" FOREIGN KEY ("inverterId") REFERENCES "DataInverter"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Surface" ADD CONSTRAINT "Surface_quickQuoteId_fkey" FOREIGN KEY ("quickQuoteId") REFERENCES "QuickQuote"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Obstacle" ADD CONSTRAINT "Obstacle_surfaceId_fkey" FOREIGN KEY ("surfaceId") REFERENCES "Surface"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FrozenObstacle" ADD CONSTRAINT "FrozenObstacle_surfaceId_fkey" FOREIGN KEY ("surfaceId") REFERENCES "FrozenSurface"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FrozenSurface" ADD CONSTRAINT "FrozenSurface_frozenQuickQuoteId_fkey" FOREIGN KEY ("frozenQuickQuoteId") REFERENCES "FrozenQuickQuote"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FrozenQuickQuote" ADD CONSTRAINT "FrozenQuickQuote_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "Organization"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FrozenQuickQuote" ADD CONSTRAINT "FrozenQuickQuote_customerUsagePointId_fkey" FOREIGN KEY ("customerUsagePointId") REFERENCES "Guest"("usagePointId") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FrozenConsumptionProductionAverage" ADD CONSTRAINT "FrozenConsumptionProductionAverage_frozenQuickQuoteId_fkey" FOREIGN KEY ("frozenQuickQuoteId") REFERENCES "FrozenQuickQuote"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FrozenMonthlyTotalConsumptionProduction" ADD CONSTRAINT "FrozenMonthlyTotalConsumptionProduction_frozenQuickQuoteId_fkey" FOREIGN KEY ("frozenQuickQuoteId") REFERENCES "FrozenQuickQuote"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
