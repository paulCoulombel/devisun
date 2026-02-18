import authConfig from '@/auth.config'
import { prisma } from '@/lib/prisma'
import { PrismaAdapter } from '@auth/prisma-adapter'
import { Role } from '@prisma/client'
import NextAuth from 'next-auth'
import { getUserById } from './lib/utils/user'

export const {
  handlers: { GET, POST },
  auth,
  signIn,
  signOut,
} = NextAuth({
  callbacks: {
    async session({ token, session }) {
      if (token.sub && session.user) {
        session.user.id = token.sub
      }
      if (token.role && session.user) {
        session.user.role = token.role as Role
        session.user.organizationId = token.organizationId as string
        session.user.firstName = token.firstName as string
        session.user.lastName = token.lastName as string
      }

      return session
    },
    async jwt({ token }) {
      if (!token.sub) return token

      if (process.env.NEXT_RUNTIME !== 'nodejs') return token
      const existingUser = await getUserById(token.sub)

      if (!existingUser) return token

      token.role = existingUser.role
      token.organizationId = existingUser.organizationId
      token.firstName = existingUser.firstName
      token.lastName = existingUser.lastName

      return token
    },
  },
  adapter: PrismaAdapter(prisma),
  session: { strategy: 'jwt' },
  jwt: {
    maxAge: 60 * 60 * 24, // jwt expires in 24 hours
  },
  ...authConfig,
})
