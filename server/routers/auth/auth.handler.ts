import { signIn, signOut } from '@/auth'
import { sendPasswordResetEmail } from '@/lib/mail'
import { prisma } from '@/lib/prisma'
import {
  generatePasswordToken,
  getValidPasswordResetToken,
} from '@/lib/utils/password-reset-token'
import { getUserByEmail } from '@/lib/utils/user'
import {
  LoginInput,
  ResetPasswordInput,
  SendPasswordTokenInput,
} from '@/server/routers/auth/auth.schema'
import { TRPCError } from '@trpc/server'
import { hash } from 'bcryptjs'
import { AuthError } from 'next-auth'

export const loginHandler = async ({
  input: { email, password },
}: {
  input: LoginInput
}) => {
  try {
    await signIn('credentials', {
      email,
      password,
      redirect: false,
    })
  } catch (error) {
    if (error instanceof AuthError && (error.type = 'CredentialsSignin')) {
      throw new TRPCError({
        code: 'UNAUTHORIZED',
        message: 'invalid_credentials',
      })
    }
    throw new TRPCError({
      code: 'INTERNAL_SERVER_ERROR',
      message: 'something_went_wrong',
    })
  }
}

export const logoutHandler = async () => {
  await signOut({
    redirect: false,
  })
}

export const sendPasswordTokenHandler = async ({
  input: { email },
}: {
  input: SendPasswordTokenInput
}) => {
  const existingUser = await getUserByEmail(email)

  if (!existingUser || !existingUser.email) {
    //If the user doesn't exist, we send the same message as if it's the case so
    //nobody can use the system in order to know if an email address is associated with an account
    //by returning here, we ensure that no email is sent to an invalid email address.
    return 'email_sent_if_exists'
  }

  const passwordResetToken = await generatePasswordToken(existingUser.email)
  await sendPasswordResetEmail(
    passwordResetToken.email,
    passwordResetToken.token,
  )

  return 'email_sent_if_exists'
}

export const resetPasswordHandler = async ({
  input: { password, token },
}: {
  input: ResetPasswordInput
}) => {
  const existingToken = await getValidPasswordResetToken(token)

  if (!existingToken) {
    throw new TRPCError({
      code: 'INTERNAL_SERVER_ERROR',
      message: 'invalid_reset_token',
    })
  }

  const existingUser = await getUserByEmail(existingToken.email)

  if (!existingUser) {
    throw new TRPCError({
      code: 'INTERNAL_SERVER_ERROR',
      message: 'something_went_wrong',
    })
  }

  const hashedPassword = await hash(password, 10)

  await prisma.user.update({
    where: { id: existingUser.id },
    data: {
      password: hashedPassword,
    },
  })

  await prisma.passwordResetToken.delete({
    where: {
      token: existingToken.token,
    },
  })
}

export const verifyPasswordTokenHandler = async ({
  input: { token },
}: {
  input: { token: string }
}) => {
  const existingToken = await getValidPasswordResetToken(token)
  return !!existingToken
}
