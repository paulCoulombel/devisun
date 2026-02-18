import { z } from 'zod'

export const getInverterListByOrganizationInputSchema = z.object({
  organizationId: z.string().uuid(),
})

export type GetInverterListByOrganizationInputType = z.infer<
  typeof getInverterListByOrganizationInputSchema
>

export const createInverterInputSchema = z
  .object({
    model: z.string().min(1),
    label: z.string().min(1),
    entry: z.number().int().positive(),
    stringPerEntry: z.number().int().positive(),
    currentMPP: z.number().positive(),
    tensionMPPMin: z.number().positive(),
    tensionMPPMax: z.number().positive(),
    guarantee: z.number().int().positive(),
    yield: z.number().min(0).max(100),
    power: z.number().positive(),
    price: z.number().positive(),
    mark: z.number().int().min(1).max(20),
    isMicroInverter: z.boolean(),
  })
  .refine((data) => data.tensionMPPMin <= data.tensionMPPMax, {
    message: 'Minimum tension must be less than or equal to maximum tension',
    path: ['tensionMPPMax'],
  })
  .refine((data) => !(data.isMicroInverter && data.entry !== 1), {
    message: 'Micro-inverters must have exactly one entry',
    path: ['entry'],
  })

export type CreateInverterInputType = z.infer<typeof createInverterInputSchema>

export const updateInverterInputSchema = z
  .object({
    id: z.string().uuid(),
    model: z.string().min(1),
    label: z.string().min(1),
    entry: z.number().int().positive(),
    stringPerEntry: z.number().int().positive(),
    currentMPP: z.number().positive(),
    tensionMPPMin: z.number().positive(),
    tensionMPPMax: z.number().positive(),
    guarantee: z.number().int().positive(),
    yield: z.number().min(0).max(100),
    power: z.number().positive(),
    price: z.number().positive(),
    mark: z.number().int().min(1).max(20),
    isMicroInverter: z.boolean(),
  })
  .refine((data) => data.tensionMPPMin <= data.tensionMPPMax, {
    message: 'Minimum tension must be less than or equal to maximum tension',
    path: ['tensionMPPMax'],
  })

export type UpdateInverterInputType = z.infer<typeof updateInverterInputSchema>
