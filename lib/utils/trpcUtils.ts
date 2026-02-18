import { auth } from '@/auth'
import { TRPCError } from '@trpc/server'

/**
 * This function makes sure that the authenticated user's organizationId matches the one given as parameter.
 * If the organizationIds don't not match, the function throws a TRPCError with code "UNAUTHORIZED" and message "Cannot access another organization's data".
 * If the organizationIds match, the function doesn't do anything.
 * @param organizationId
 */
export const verifyUserInOrganization = async (organizationId: string) => {
  const session = await auth()
  if (session?.user.organizationId !== organizationId) {
    throw new TRPCError({
      code: 'UNAUTHORIZED',
      message: "Cannot access another organization's data",
    })
  }
}
