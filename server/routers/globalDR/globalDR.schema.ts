import {
  ChartsCalculationResults,
  FinalPageCalculationResults,
} from '@/objects/type'
import { z } from 'zod'

export const individualElectricityPriceInDBSchema = z.discriminatedUnion(
  'contractType',
  [
    z.object({
      contractType: z.literal('NoDifferentiation'),
      price: z.coerce.number().min(0).optional(),
    }),
    z.object({
      contractType: z.literal('OffPeaks'),
      price: z
        .object({
          HC: z.coerce.number(),
          HP: z.coerce.number(),
        })
        .optional(),
      offPeakSlots: z.array(
        z.object({
          start: z.coerce.number().min(0),
          end: z.coerce.number().min(0),
        }),
      ),
    }),
    z.object({
      contractType: z.literal('OffPeaks2Seasons'),
      price: z
        .object({
          HCB: z.coerce.number(),
          HPB: z.coerce.number(),
          HCH: z.coerce.number(),
          HPH: z.coerce.number(),
        })
        .optional(),
      offPeakSlots: z.array(
        z.object({
          start: z.coerce.number().min(0),
          end: z.coerce.number().min(0),
        }),
      ),
    }),
  ],
)

export const individualElectricityPriceSchema = z.discriminatedUnion(
  'contractType',
  [
    z.object({
      contractType: z.literal('NoDifferentiation'),
      price: z.number().min(0),
    }),
    z.object({
      contractType: z.literal('OffPeaks2Seasons'),
      price: z.object({
        HCB: z.number().gt(0),
        HCH: z.number().gt(0),
        HPH: z.number().gt(0),
        HPB: z.number().gt(0),
      }),
      offPeakSlots: z.array(
        z.object({
          start: z.coerce.number().min(0),
          end: z.coerce.number().min(0),
        }),
      ),
    }),
    z.object({
      contractType: z.literal('OffPeaks'),
      price: z.object({
        HC: z.number().gt(0),
        HP: z.number().gt(0),
      }),
      offPeakSlots: z.array(
        z.object({
          start: z.coerce.number().min(0),
          end: z.coerce.number().min(0),
        }),
      ),
    }),
  ],
)

export const createGlobalDRInputSchema = z.object({
  quickQuoteName: z.string().min(1),
  surfaces: z
    .array(
      z
        .object({
          dimension: z.object({
            X: z.coerce.number().gt(0),
            Y: z.coerce.number().gt(0),
          }),
          slope: z.coerce.number().gte(0).lt(90),
          orientation: z.coerce.number().pipe(z.number().gte(-180).lte(180)),
          obstacles: z.array(
            z.object({
              offSetX: z.coerce.number().gte(0),
              offSetY: z.coerce.number().gte(0),
              height: z.coerce.number().gt(0),
              width: z.coerce.number().gt(0),
            }),
          ),
        })
        .refine((surface) => {
          for (const obstacle of surface.obstacles) {
            if (
              obstacle.offSetX + obstacle.width > surface.dimension.X ||
              obstacle.offSetY + obstacle.height > surface.dimension.Y
            ) {
              return false
            }
          }
          return true
        }),
    )
    .nonempty(),
  cableDistance: z.coerce.number().gt(0),
  structureId: z.string().uuid(),
  individualElectricityPrice: individualElectricityPriceSchema.optional(),
  usagePointId: z.coerce.number(),
  installationLatitude: z.number(),
  installationLongitude: z.number(),
  wantedCoefficients: z.object({
    savingMoney: z.number().gte(0).lte(1),
    quality: z.number().gte(0).lte(1),
    power: z.number().gte(0).lte(1),
  }),
  imageWithSolarPotential: z.string().optional(),
})
export type createGlobalDRInputType = z.infer<typeof createGlobalDRInputSchema>

export const getGlobalDRInputSchema = z.object({
  quickQuoteId: z.string(),
})
export type getGlobalDRInputType = z.infer<typeof getGlobalDRInputSchema>

export const globalDRBuildSchema = z.object({
  surfaces: z
    .array(
      z.object({
        dimension: z.object({
          X: z.coerce.number().gt(2),
          Y: z.coerce.number().gt(2),
        }),
        slope: z.coerce.number().gte(0).lt(90),
        orientation: z.coerce.number().gte(-180).lte(180),
        obstacles: z.array(
          z.object({
            offSetX: z.coerce.number().gt(0),
            offSetY: z.coerce.number().gt(0),
            width: z.coerce.number().gte(0),
            height: z.coerce.number().gte(0),
          }),
        ),
      }),
    )
    .nonempty(),
  chosenInverter: z.discriminatedUnion(`automaticChoice`, [
    z.object({
      automaticChoice: z.literal(false),
      invertersCombination: z.array(
        z.object({
          inverterId: z.string().uuid(),
          count: z.coerce.number().gt(0),
        }),
      ),
      wantedCoefficients: z.object({
        savingMoney: z.number().min(0).max(1),
        quality: z.number().min(0).max(1),
      }),
    }),
    z.object({
      automaticChoice: z.literal(true),
      wantedCoefficients: z.object({
        savingMoney: z.number().min(0).max(1),
        quality: z.number().min(0).max(1),
      }),
    }),
  ]),
  chosenPanel: z.discriminatedUnion(`automaticChoice`, [
    z.object({
      automaticChoice: z.literal(false),
      panelId: z.string().uuid(),
      characteristicsPerSurface: z.array(
        z.object({
          orientation: z.enum(['LANDSCAPE', 'PORTRAIT']),
          count: z.coerce.number().gte(0),
        }),
      ),
      wantedCoefficients: z.object({
        savingMoney: z.number().min(0).max(1),
        quality: z.number().min(0).max(1),
        power: z.number().min(0).max(1),
      }),
    }),
    z.object({
      automaticChoice: z.literal(true),
      wantedCoefficients: z.object({
        savingMoney: z.number().min(0).max(1),
        quality: z.number().min(0).max(1),
        power: z.number().min(0).max(1),
      }),
    }),
  ]),
  cableDistance: z.coerce.number().gte(0),
  structureId: z.string(),
  individualElectricityPrice: individualElectricityPriceInDBSchema.optional(),
  quickQuoteName: z.string(),
  drivingDistanceInKm: z.number(),
  drivingTimeInMinutes: z.number(),
  organizationId: z.string(),
  installationLatitude: z.number(),
  installationLongitude: z.number(),
  battery: z.object({
    capacityInkWh: z.number().gte(0),
    isVirtual: z.boolean(),
    price: z.number().min(0),
  }),
  installationPowerForPvgisProduction: z.number().gt(0),
  hourlyProduction: z
    .array(
      z.object({
        date: z.date(),
        production: z.array(z.number()),
        // Can we ensure that the consumption array has 24 elements with your modifications?
        // production: z.array(z.number()).length(24),
      }),
    )
    .optional(),
  hourlyConsumption: z
    .array(
      z.object({
        date: z.date(),
        consumption: z.array(z.number()),
        // Can we ensure that the consumption array has 24 elements with your modifications?
        // consumption: z.array(z.number()).length(24),
      }),
    )
    .optional(),
  powerLimit: z.number(),
  priceLimit: z.number().optional(),
  needPvgisApiCall: z.boolean(),
  isConsentGiven: z.boolean(),
  bankLoan: z
    .object({
      amount: z.number().gt(0),
      duration: z.number().gt(0),
      rate: z.number().gte(0),
    })
    .optional(),
  quickQuoteId: z.string().optional(),
})
export type QuickQuoteFinalPageType = {
  calculations: FinalPageCalculationResults
  customer: { customerName: string; customerAddress: string }
  charts: ChartsCalculationResults
}

export const editQuickQuoteInputSchema = z.object({
  quickQuoteId: z.string().uuid(),
  powerLimit: z.number().optional(),
  priceLimit: z.number().optional(),
  acCableDistance: z.number(),
  structureId: z.string().uuid(),
  battery: z.object({
    capacityInkWh: z.number().min(0),
    price: z.number().min(0),
    isVirtual: z.boolean(),
  }),
  bankLoan: z
    .object({
      amount: z.number().min(1),
      duration: z.number().min(1),
      rate: z.number().min(1).optional(),
    })
    .optional(),
  showSelfSubsistenceRentability: z.boolean(),
  showExcessResellingRentability: z.boolean(),
  showTotalResellingRentability: z.boolean(),
  individualElectricityPrice: individualElectricityPriceSchema.optional(),
  chosenInverter: z.discriminatedUnion(`automaticChoice`, [
    z.object({
      automaticChoice: z.literal(false),
      invertersCombination: z.array(
        z.object({
          inverterId: z.string().uuid(),
          count: z.coerce.number().gte(0),
        }),
      ),
      wantedCoefficients: z.object({
        savingMoney: z.number().min(0).max(1),
        quality: z.number().min(0).max(1),
      }),
    }),
    z.object({
      automaticChoice: z.literal(true),
      wantedCoefficients: z.object({
        savingMoney: z.number().min(0).max(1),
        quality: z.number().min(0).max(1),
      }),
    }),
  ]),
  chosenPanel: z.discriminatedUnion(`automaticChoice`, [
    z.object({
      automaticChoice: z.literal(false),
      panelId: z.string().uuid(),
      characteristicsPerSurface: z.array(
        z.object({
          orientation: z.enum(['LANDSCAPE', 'PORTRAIT']),
          count: z.coerce.number().gte(1),
        }),
      ),
      wantedCoefficients: z.object({
        savingMoney: z.number().min(0).max(1),
        quality: z.number().min(0).max(1),
        power: z.number().min(0).max(1),
      }),
    }),
    z.object({
      automaticChoice: z.literal(true),
      wantedCoefficients: z.object({
        savingMoney: z.number().min(0).max(1),
        quality: z.number().min(0).max(1),
        power: z.number().min(0).max(1),
      }),
    }),
  ]),
})
export type EditQuickQuoteInput = z.infer<typeof editQuickQuoteInputSchema>

export const freezeQuickQuoteHandlerInputSchema = z.object({
  quickQuoteId: z.string(),
})
export type freezeQuickQuoteHandlerInputType = z.infer<
  typeof freezeQuickQuoteHandlerInputSchema
>

export const deleteQuickQuoteHandlerInputSchema = z.object({
  quickQuoteId: z.string(),
  isFrozen: z.boolean(),
})
export type deleteQuickQuoteHandlerInputType = z.infer<
  typeof deleteQuickQuoteHandlerInputSchema
>
export interface QuickQuoteHeader {
  id: string
  quickQuoteName: string
  /**
   * This string represents a Date (trpc uses JSON.stringify on the date coming from the database)
   */
  createdAt: string
  /**
   * Formatted as `${firstName} ${lastName}`
   */
  creatorName: string
  frozen: boolean
}
