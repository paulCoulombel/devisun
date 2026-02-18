import { z } from 'zod'

export const createFinalPagePdfInputSchema = z.object({
  quickQuoteId: z.string(),
  isFrozen: z.boolean(),
  displayedMonths: z.array(z.string()),
  // boolean to indicate if the section should be included in the PDF
  pricePowerSection: z.boolean(),
  rentabilitySection: z.boolean(),
  chartsSection: z.boolean(),
  bestInverterCombinationSection: z.boolean(),
  equipmentSection: z.boolean(),
  customerSection: z.boolean(),
  priceDetailsSection: z.boolean(),
  panelsPerSurfaceSection: z.boolean(),
  surfacesSection: z.boolean(),
})
