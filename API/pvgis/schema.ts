import { z } from 'zod'

export const fetchPvgisDataInputSchema = z.object({
  longitude: z.number().gte(-180).lte(180),
  latitude: z.number().gte(-90).lte(90),
  slope: z.number().gte(0).lte(90),
  power: z.number().gte(0),
  loss: z.number().gte(0),
  pvTechChoice: z.string(),
  aspect: z.number().gte(-180).lte(180),
})

export type fetchPvgisDataInputType = z.infer<typeof fetchPvgisDataInputSchema>

export const PvgisResponseSchema = z.object({
  data: z.object({
    outputs: z.object({
      hourly: z.array(
        z.object({
          time: z.string(),
          P: z.number(),
        }),
      ),
    }),
  }),
})

export type PvgisResponse = z.infer<typeof PvgisResponseSchema>
export const PvgisDataSchema = z.array(
  z.object({
    time: z.string(),
    hourlyPower: z.number(),
  }),
)

export type PvgisData = z.infer<typeof PvgisDataSchema>
