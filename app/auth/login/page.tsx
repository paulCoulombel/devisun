'use client'
import FormError from '@/components/custom-components/forms/form-error'
import { FormInput } from '@/components/custom-components/forms/form-input'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Form, FormField } from '@/components/ui/form'
import { DEFAULT_LOGIN_REDIRECT } from '@/routes'
import { trpc } from '@/server/client'
import {
  baseLoginInputSchema,
  LoginInput,
} from '@/server/routers/auth/auth.schema'
import { zodResolver } from '@hookform/resolvers/zod'
import { useTranslations } from 'next-intl'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'

export default function LoginForm() {
  const authT = useTranslations('auth')
  const commonT = useTranslations('common')
  const loginInputSchemaWithTranslations = baseLoginInputSchema(authT)
  const [errorMessage, setErrorMessage] = useState<string | undefined>('')
  const router = useRouter()
  const loginMutation = trpc.auth.login.useMutation({
    onSuccess: () => {
      router.push(DEFAULT_LOGIN_REDIRECT)
      window.location.reload()
    },
    onError: (error) => {
      setErrorMessage(error.message)
    },
  })
  const form = useForm<z.infer<typeof loginInputSchemaWithTranslations>>({
    resolver: zodResolver(loginInputSchemaWithTranslations),
    defaultValues: {
      email: '',
      password: '',
    },
  })
  const handleSubmit = (values: LoginInput) => {
    setErrorMessage('')
    loginMutation.mutate(values)
  }
  return (
    <Card className="absolute left-1/2 top-1/2 w-full max-w-md -translate-x-1/2 -translate-y-1/2 border-4">
      <CardHeader className="border-b-2 text-center text-2xl font-semibold">
        {authT('login')}
      </CardHeader>
      <CardContent className="mt-6">
        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(handleSubmit)}
            className="space-y-6"
          >
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormInput
                  disabled={loginMutation.isPending}
                  field={field}
                  label={authT('email')}
                  placeholder={authT('email_example')}
                />
              )}
            />
            <FormField
              control={form.control}
              name="password"
              render={({ field }) => (
                <FormInput
                  disabled={loginMutation.isPending}
                  field={field}
                  label={authT('password')}
                  type="password"
                  placeholder={authT('password_example')}
                />
              )}
            />
            <Button
              size="sm"
              variant="link"
              asChild
              className="!mt-1 px-0 font-normal"
            >
              <Link href="/auth/resetPassword">{authT('forgot_password')}</Link>
            </Button>
            <FormError
              message={
                errorMessage
                  ? errorMessage === 'invalid_credentials'
                    ? authT(errorMessage)
                    : commonT('unexpected_error')
                  : undefined
              }
            />
            <Button
              disabled={loginMutation.isPending}
              type="submit"
              className="w-full"
            >
              {authT('submit')}
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  )
}
