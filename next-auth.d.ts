import { Role } from '@prisma/client'
import { DefaultSession } from 'next-auth'

export type ExtendedUser = Omit<DefaultSession['user'], 'name' | 'id'> & {
  id: string
  role: Role
  organizationId: string
  firstName: string
  lastName: string
}
declare module 'next-auth' {
  interface Session {
    user: ExtendedUser
  }
}
