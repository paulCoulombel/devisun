import { auth } from '@/auth'
import { ExtendedUser } from '@/next-auth'
import { Role } from '@prisma/client'
import { initTRPC, TRPCError } from '@trpc/server'

const trpc = initTRPC.create()

export const router = trpc.router

export type ProtectedProcedureContext = {
  user: ExtendedUser
}

const generateRoleCheckerMiddleware = (role: Role) =>
  trpc.middleware(async ({ next }) => {
    const rolesLevels = {
      [Role.USER]: 1,
      [Role.SUPERUSER]: 2,
      [Role.ADMIN]: 3,
    }
    const session = await auth()
    if (!session || rolesLevels[session.user.role] < rolesLevels[role]) {
      throw new TRPCError({
        code: 'UNAUTHORIZED',
        message: 'You are not authorized to access this resource',
      })
    }
    return next({
      ctx: {
        user: session.user,
      },
    })
  })

export const adminProcedure = trpc.procedure.use(
  generateRoleCheckerMiddleware(Role.ADMIN),
)

export const superUserProcedure = trpc.procedure.use(
  generateRoleCheckerMiddleware(Role.SUPERUSER),
)

export const userProcedure = trpc.procedure.use(
  generateRoleCheckerMiddleware(Role.USER),
)

export const publicProcedure = trpc.procedure

export const unAuthenticatedProcedure = trpc.procedure.use(
  trpc.middleware(async ({ next }) => {
    const session = await auth()
    if (session) {
      throw new TRPCError({
        code: 'UNAUTHORIZED',
        message:
          'You need to log out before trying to use an authentication related procedure',
      })
    }
    return next()
  }),
)
