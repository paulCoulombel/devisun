import { z } from 'zod'

export const baseLoginInputSchema = (t: (arg: string) => string) =>
  z.object({
    email: z
      .string()
      .min(1, { message: t('email_required') })
      .email({
        message: t('invalid_email'),
      }),
    password: z.string().min(1, { message: t('password_required') }),
  })

export const loginInputSchema = z.object({
  email: z.string().min(1).email(),
  password: z.string().min(1),
})

export type LoginInput = z.infer<typeof loginInputSchema>

export const generateSendPasswordTokenFormSchema = (
  t: (arg: string) => string,
) =>
  z.object({
    email: z.string().email({ message: t('invalid_email') }),
  })

export const sendPasswordTokenInputSchema = z.object({
  email: z.string().min(1).email(),
})

export type SendPasswordTokenInput = z.infer<
  typeof sendPasswordTokenInputSchema
>

export const generateNewPasswordFormSchema = (authT: (arg: string) => string) =>
  z
    .object({
      password: z
        .string()
        .min(8, { message: authT('password_must_be_8_characters') }),
      passwordConfirm: z
        .string()
        .min(8, { message: authT('password_must_be_8_characters') }),
    })
    .refine(({ password, passwordConfirm }) => password === passwordConfirm, {
      message: authT('passwords_must_match'),
      path: ['passwordConfirm'],
    })

export type ResetPasswordFormData = z.infer<
  ReturnType<typeof generateNewPasswordFormSchema>
>

export const resetPasswordInputSchema = z.object({
  password: z.string().min(8),
  token: z.string(),
})

export type ResetPasswordInput = z.infer<typeof resetPasswordInputSchema>
