// cspell: word uuidv
import { prisma } from '@/lib/prisma'
import { addHours } from 'date-fns'
import { v4 as uuidv4 } from 'uuid'
export const getValidPasswordResetToken = async (token: string) => {
  try {
    const passwordResetToken = await prisma.passwordResetToken.findUnique({
      where: {
        token,
        expiresAt: {
          gt: new Date(),
        },
      },
    })

    return passwordResetToken
  } catch {
    return null
  }
}

export const getPasswordResetTokenByEmail = async (email: string) => {
  try {
    const passwordResetToken = await prisma.passwordResetToken.findFirst({
      where: {
        email,
      },
    })

    return passwordResetToken
  } catch {
    return null
  }
}

export const generatePasswordToken = async (email: string) => {
  const token = uuidv4()

  const existingToken = await getPasswordResetTokenByEmail(email)

  if (existingToken) {
    //If a token already exists for this email, we delete it before creating a new one
    await prisma.passwordResetToken.delete({
      where: {
        token: existingToken.token,
      },
    })
  }

  const passwordResetToken = await prisma.passwordResetToken.create({
    data: {
      email,
      token,
      expiresAt: addHours(new Date(), 1), // Set expiration to 1 hour from now,
    },
  })

  return passwordResetToken
}
