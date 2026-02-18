import { idSchema } from '@/server/global-schema'
import { z } from 'zod'

export const solarPanelBaseSchema = z.object({
  model: z.string().min(1, 'Model is required'),
  label: z.string().min(1, 'Label is required'),
  power: z
    .number()
    .positive('Power must be positive')
    .lte(1, 'Power is in kWc, it cannot exceed 1kWc'),
  xDimension: z.number().positive('X dimension must be positive'),
  yDimension: z.number().positive('Y dimension must be positive'),
  price: z.number().positive('Price must be positive'),
  tension: z.number().positive('Voltage must be positive'),
  current: z.number().positive('Current must be positive'),
  yield: z.number().min(0).max(1, 'Yield must be between 0 and 1'),
  bifacial: z.boolean(),
  weight: z.number().positive('Weight must be positive'),
  materialGuarantee: z
    .number()
    .int()
    .gte(0, 'Material guarantee must be greater than or equal to 0'),
  productionGuarantee: z
    .number()
    .int()
    .gte(0, 'Production guarantee must be greater than or equal to 0'),
  mark: z.number().int().min(1).max(20, 'Mark must be between 1 and 20'),
})

export const createSolarPanelInputSchema = solarPanelBaseSchema

export type CreateSolarPanelInputType = z.infer<
  typeof createSolarPanelInputSchema
>

export const updateSolarPanelInputSchema = solarPanelBaseSchema.merge(idSchema)

export type UpdateSolarPanelInputType = z.infer<
  typeof updateSolarPanelInputSchema
>
