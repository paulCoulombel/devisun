import { Role } from '@prisma/client'

/**
 * Checks if a user with a specific role can access a resource that requires a certain access level.
 *
 * @param userRole - The role of the user trying to access the resource.
 * @param accessLevel - The required access level for the resource.
 * @returns {boolean} - Returns true if the user has sufficient access, false otherwise.
 */
export const can = ({
  userRole,
  accessLevel,
}: {
  userRole?: Role
  accessLevel: Role
}): boolean => {
  if (!userRole) return false // If userRole is not defined, deny access
  const rolesLevels = {
    [Role.USER]: 1,
    [Role.SUPERUSER]: 2,
    [Role.ADMIN]: 3,
  }
  return rolesLevels[userRole] >= rolesLevels[accessLevel]
}
