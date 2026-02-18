import { useTranslations } from 'next-intl'
import { z } from 'zod'

export const generateSolarPanelFormSchema = (
  commonT: ReturnType<typeof useTranslations>,
  solarPanelsT: ReturnType<typeof useTranslations>,
) =>
  z.object({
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
    power: z.coerce
      .number({
        message: commonT('mandatory_field'),
      })
      .positive({
        message: commonT('must_be_greater', { limit: 0 }),
      })
      .lte(1, { message: solarPanelsT('form_power_max') }),
    xDimension: z.coerce
      .number({
        message: commonT('mandatory_field'),
      })
      .positive({
        message: commonT('must_be_greater', { limit: 0 }),
      }),
    yDimension: z.coerce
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
    tension: z.coerce
      .number({
        message: commonT('mandatory_field'),
      })
      .positive({
        message: commonT('must_be_greater', { limit: 0 }),
      }),
    current: z.coerce
      .number({
        message: commonT('mandatory_field'),
      })
      .positive({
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
    bifacial: z.boolean().default(false),
    weight: z.coerce
      .number({
        message: commonT('mandatory_field'),
      })
      .positive({
        message: commonT('must_be_greater', { limit: 0 }),
      }),
    materialGuarantee: z.coerce
      .number({
        message: commonT('mandatory_field'),
      })
      .int({
        message: commonT('mandatory_field'),
      })
      .gte(0, {
        message: commonT('must_be_greater_or_equal', { limit: 0 }),
      }),
    productionGuarantee: z.coerce
      .number({
        message: commonT('mandatory_field'),
      })
      .int({
        message: commonT('mandatory_field'),
      })
      .gte(0, {
        message: commonT('must_be_greater_or_equal', { limit: 0 }),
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
  })

export type SolarPanelFormData = z.infer<
  ReturnType<typeof generateSolarPanelFormSchema>
>
