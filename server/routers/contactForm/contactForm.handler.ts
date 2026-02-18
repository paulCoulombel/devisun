import { prisma } from '@/lib/prisma'
import { SaveContactFormInput } from './contactForm.schema'

export const saveContactFormHandler = async ({
  input,
}: {
  input: SaveContactFormInput
}) => {
  await prisma.contactInformation
    .create({
      data: {
        firstName: input.firstName,
        lastName: input.lastName,
        email: input.email,
        phone: input.phone,
        additionalInformation: input.additionalInformation,
        companyName: input.companyName,
      },
    })
    .catch((error) => {
      console.error('Error saving contact form:', error)
      throw error
    })
}

export const getAllContactInformationHandler = async () => {
  return await prisma.contactInformation
    .findMany({
      orderBy: {
        createdAt: 'desc',
      },
    })
    .catch((error) => {
      console.error('Error fetching contact information:', error)
      throw error
    })
}

export const markContactInformationAsContactedHandler = async ({
  input: { id },
}: {
  input: {
    id: string
  }
}) => {
  return await prisma.contactInformation
    .update({
      where: { id },
      data: { contactedAt: new Date() },
    })
    .catch((error) => {
      console.error('Error marking contact information as contacted:', error)
      throw error
    })
}

export const deleteContactInformationHandler = async ({
  input: { id },
}: {
  input: {
    id: string
  }
}) => {
  return await prisma.contactInformation
    .delete({
      where: { id },
    })
    .catch((error) => {
      console.error('Error deleting contact information:', error)
      throw error
    })
}
