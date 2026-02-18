import z from 'zod'

export const saveContactFormInputSchema = z.object({
  firstName: z.string().min(1),
  lastName: z.string().min(1),
  email: z.string().min(1).email(),
  phone: z.string().min(1),
  additionalInformation: z.string().optional(),
  companyName: z.string().min(1),
})

export type SaveContactFormInput = z.infer<typeof saveContactFormInputSchema>
