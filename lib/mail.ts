import GuestInvitationEmail from '@/react-email-starter/emails/GuestInvitationMail'
import ResetPasswordEmail from '@/react-email-starter/emails/ResetPasswordMail'
import VerifyConsentMail from '@/react-email-starter/emails/VerifyConsentMail'
import { Resend } from 'resend'

export const sendPasswordResetEmail = async (email: string, token: string) => {
  const resend = new Resend(process.env.RESEND_API_KEY)
  const resetLink = `${process.env.DOMAIN}/auth/newPassword?token=${token}`

  await resend.emails.send({
    from: 'Devisun@devisun.fr',
    to: email,
    //cspell:disable-next-line
    subject: '[Devisun] Réinitialisez votre mot de passe.',
    react: ResetPasswordEmail({
      link: resetLink,
      imageBaseUrl:
        process.env.NODE_ENV === 'production'
          ? (process.env.DOMAIN as string)
          : '/static',
    }),
  })
}

export const sendEnedisGuestInvitation = async (
  email: string,
  link: string,
  organizationName: string,
) => {
  const resend = new Resend(process.env.RESEND_API_KEY)

  await resend.emails.send({
    from: 'Devisun@devisun.fr',
    to: email,
    //cspell:disable-next-line
    subject: `[Devisun] ${organizationName} vous invite à partager votre consommation`,
    react: GuestInvitationEmail({
      imageBaseUrl:
        process.env.NODE_ENV === 'production'
          ? (process.env.DOMAIN as string)
          : '/static',
      link: `${link}`,
      organizationName,
    }),
  })
}
export const sendConsentConfirmationEmail = async (
  email: string,
  link: string,
  organizationName: string,
) => {
  const resend = new Resend(process.env.RESEND_API_KEY)

  await resend.emails.send({
    from: 'Devisun@devisun.fr',
    to: email,
    //cspell:disable-next-line
    subject: `[Devisun] Vérifiez votre consentement pour partager votre consommation avec ${organizationName}`,
    react: VerifyConsentMail({
      imageBaseUrl:
        process.env.NODE_ENV === 'production'
          ? (process.env.DOMAIN as string)
          : '/static',
      link: `${link}`,
      organizationName,
    }),
  })
}
