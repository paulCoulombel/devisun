import { z } from 'zod'

export const findSurfaceInputSchema = z.object({
  location: z.object({
    lat: z.number(),
    lng: z.number(),
  }),
})
