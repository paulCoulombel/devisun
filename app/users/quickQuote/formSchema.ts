import { useTranslations } from 'next-intl'
import { z } from 'zod'

export const generateQuickQuoteFormSchema = (
  commonT: ReturnType<typeof useTranslations>,
  quickQuoteT: ReturnType<typeof useTranslations>,
) =>
  z.object({
    quickQuoteName: z
      .string({
        message: commonT('mandatory_field'),
      })
      .min(1, {
        message: commonT('mandatory_field'),
      }),
    surfaces: z
      .array(
        z
          .object({
            dimension: z.object({
              X: z.coerce
                .number({
                  message: commonT('mandatory_field'),
                })
                .gt(0, {
                  message: commonT('must_be_greater', { limit: 0 }),
                }),
              Y: z.coerce
                .number({
                  message: commonT('mandatory_field'),
                })
                .gt(0, {
                  message: commonT('must_be_greater', { limit: 0 }),
                }),
            }),
            slope: z.coerce
              .number({
                message: commonT('mandatory_field'),
              })
              .gte(0, {
                message: commonT('must_be_between', { min: 0, max: 90 }),
              })
              .lt(90, {
                message: commonT('must_be_between', { min: 0, max: 90 }),
              }),
            orientation: z.coerce.number().pipe(
              z
                .number({
                  message: commonT('mandatory_field'),
                })
                .gte(-180, {
                  message: commonT('must_be_between', {
                    min: -180,
                    max: 180,
                  }),
                })
                .lte(180, {
                  message: commonT('must_be_between', {
                    min: -180,
                    max: 180,
                  }),
                }),
            ),
            obstacles: z.array(
              z.object({
                offSetX: z.coerce
                  .number({ message: commonT('mandatory_field') })
                  .gte(0, {
                    message: commonT('must_be_greater', { limit: 0 }),
                  }),
                offSetY: z.coerce
                  .number({ message: commonT('mandatory_field') })
                  .gte(0, {
                    message: commonT('must_be_greater', { limit: 0 }),
                  }),
                width: z.coerce
                  .number({ message: commonT('mandatory_field') })
                  .gt(0, {
                    message: commonT('must_be_greater', { limit: 0 }),
                  }),
                height: z.coerce
                  .number({ message: commonT('mandatory_field') })
                  .gt(0, {
                    message: commonT('must_be_greater', { limit: 0 }),
                  }),
              }),
            ),
          })
          .refine(
            (surface) => {
              for (const obstacle of surface.obstacles) {
                if (
                  obstacle.offSetX + obstacle.width >
                    surface.dimension.X + 0.5 ||
                  obstacle.offSetY + obstacle.height > surface.dimension.Y + 0.5
                ) {
                  return false
                }
              }
              return true
            },
            {
              message: quickQuoteT('obstacle_must_be_inside_surface'),
            },
          ),
      )
      .nonempty(),
    cableDistance: z.coerce
      .number({
        message: commonT('mandatory_field'),
      })
      .gt(0, {
        message: commonT('must_be_greater', { limit: 0 }),
      }),
    structureId: z
      .string({ message: commonT('mandatory_field') })
      .uuid({ message: commonT('mandatory_field') }),
    individualElectricityPrice: z
      .discriminatedUnion('contractType', [
        z.object({
          contractType: z.literal('NoDifferentiation'),
          price: z.coerce
            .number({
              message: commonT('mandatory_field'),
            })
            .gt(0, {
              message: commonT('must_be_greater', { limit: 0 }),
            }),
        }),
        z.object({
          contractType: z.literal('OffPeaks'),
          price: z.object({
            HP: z.coerce
              .number({
                message: commonT('mandatory_field'),
              })
              .gt(0, {
                message: commonT('must_be_greater', { limit: 0 }),
              }),
            HC: z.coerce
              .number({
                message: commonT('mandatory_field'),
              })
              .gt(0, {
                message: commonT('must_be_greater', { limit: 0 }),
              }),
          }),
          offPeakSlots: z.array(
            z.object({
              start: z.coerce.number().min(0, {
                message: commonT('must_be_greater', { limit: 0 }),
              }),
              end: z.coerce.number().min(0, {
                message: commonT('must_be_greater', { limit: 0 }),
              }),
            }),
          ),
        }),
        z.object({
          contractType: z.literal('OffPeaks2Seasons'),
          price: z.object({
            HPB: z.coerce
              .number({
                message: commonT('mandatory_field'),
              })
              .gt(0, {
                message: commonT('must_be_greater', { limit: 0 }),
              }),
            HCB: z.coerce
              .number({
                message: commonT('mandatory_field'),
              })
              .gt(0, {
                message: commonT('must_be_greater', { limit: 0 }),
              }),
            HPH: z.coerce
              .number({
                message: commonT('mandatory_field'),
              })
              .gt(0, {
                message: commonT('must_be_greater', { limit: 0 }),
              }),
            HCH: z.coerce
              .number({
                message: commonT('mandatory_field'),
              })
              .gt(0, {
                message: commonT('must_be_greater', { limit: 0 }),
              }),
          }),
          offPeakSlots: z.array(
            z.object({
              start: z.coerce.number().min(0, {
                message: commonT('must_be_greater', { limit: 0 }),
              }),
              end: z.coerce.number().min(0, {
                message: commonT('must_be_greater', { limit: 0 }),
              }),
            }),
          ),
        }),
      ])
      .optional(),
    usagePointId: z.coerce
      .number({
        message: commonT('mandatory_field'),
      })
      .gt(0, {
        message: commonT('mandatory_field'),
      }),
  })

export type QuickQuoteFormData = z.infer<
  ReturnType<typeof generateQuickQuoteFormSchema>
>
