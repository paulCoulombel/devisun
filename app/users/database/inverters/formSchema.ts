import { useTranslations } from 'next-intl'
import { z } from 'zod'

export const generateInverterFormSchema = (
  commonT: ReturnType<typeof useTranslations>,
) =>
  z
    .object({
      model: z
        .string({
          message: commonT('mandatory_field'),
        })
        .min(1, {
          message: commonT('mandatory_field'),
        }),
      label: z
        .string({
          message: commonT('mandatory_field'),
        })
        .min(1, {
          message: commonT('mandatory_field'),
        }),
      entry: z.coerce
        .number({
          message: commonT('mandatory_field'),
        })
        .int({
          message: commonT('mandatory_field'),
        })
        .positive({
          message: commonT('must_be_greater', { limit: 0 }),
        }),
      stringPerEntry: z.coerce
        .number({
          message: commonT('mandatory_field'),
        })
        .int({
          message: commonT('mandatory_field'),
        })
        .positive({
          message: commonT('must_be_greater', { limit: 0 }),
        }),
      currentMPP: z.coerce
        .number({
          message: commonT('mandatory_field'),
        })
        .positive({
          message: commonT('must_be_greater', { limit: 0 }),
        }),
      tensionMPPMin: z.coerce
        .number({
          message: commonT('mandatory_field'),
        })
        .positive({
          message: commonT('must_be_greater', { limit: 0 }),
        }),
      tensionMPPMax: z.coerce
        .number({
          message: commonT('mandatory_field'),
        })
        .positive({
          message: commonT('must_be_greater', { limit: 0 }),
        }),
      guarantee: z.coerce
        .number({
          message: commonT('mandatory_field'),
        })
        .int({
          message: commonT('mandatory_field'),
        })
        .gte(0, {
          message: commonT('must_be_greater', { limit: 0 }),
        }),
      yield: z.coerce
        .number({
          message: commonT('mandatory_field'),
        })
        .min(0, {
          message: commonT('must_be_between', { min: 0, max: 1 }),
        })
        .max(1, {
          message: commonT('must_be_between', { min: 0, max: 1 }),
        }),
      power: z.coerce
        .number({
          message: commonT('mandatory_field'),
        })
        .positive({
          message: commonT('must_be_greater', { limit: 0 }),
        }),
      price: z.coerce
        .number({
          message: commonT('mandatory_field'),
        })
        .positive({
          message: commonT('must_be_greater', { limit: 0 }),
        }),
      mark: z.coerce
        .number({
          message: commonT('mandatory_field'),
        })
        .int({
          message: commonT('mandatory_field'),
        })
        .min(1, {
          message: commonT('must_be_between', { min: 1, max: 20 }),
        })
        .max(20, {
          message: commonT('must_be_between', { min: 1, max: 20 }),
        }),
      isMicroInverter: z.boolean().default(false),
    })
    .refine((data) => data.tensionMPPMin <= data.tensionMPPMax, {
      message: commonT('min_must_be_less_than_max'),
      path: ['tensionMPPMax'],
    })

export type InverterFormData = z.infer<
  ReturnType<typeof generateInverterFormSchema>
>
