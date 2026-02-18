import { useTranslations } from 'next-intl'
import { z } from 'zod'

export const generateGuestFormSchema = (
  commonT: ReturnType<typeof useTranslations>,
  guestT: ReturnType<typeof useTranslations>,
) => {
  return z.object({
    email: z
      .string()
      .min(1, { message: commonT('mandatory_field') })
      .email({ message: guestT('must_be_valid_email') }),
    isLinkyUsagePoint: z.boolean(),
  })
}
export type GuestFormData = z.infer<ReturnType<typeof generateGuestFormSchema>>
