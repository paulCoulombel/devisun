import type { NextAuthConfig } from 'next-auth'
import Credentials from 'next-auth/providers/credentials'
import { loginInputSchema } from '@/server/routers/auth/auth.schema'
import { getUserByEmail } from './lib/utils/user'
import { compare } from 'bcryptjs'

export default {
  providers: [
    Credentials({
      async authorize(credentials) {
        const validatedCredentials = loginInputSchema.safeParse(credentials)
        if (!validatedCredentials.success) {
          return null
        }
        const { email, password } = validatedCredentials.data

        const user = await getUserByEmail(email)

        if (!user || !user.password) {
          return null
        }

        const passwordMatch = await compare(password, user.password)

        if (passwordMatch) {
          return user
        }

        return null
      },
    }),
  ],
} satisfies NextAuthConfig
