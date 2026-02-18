import { z } from 'zod'

export const idSchema = z.object({
  id: z.string(),
})
export type IdSchema = z.infer<typeof idSchema>

export const organizationIdSchema = z.object({
  organizationId: z.string().uuid(),
  guestInvitationId: z.string().uuid(),
})
export type OrganizationIdSchema = z.infer<typeof organizationIdSchema>
