'use client'
import { FormInput } from '@/components/custom-components/forms/form-input'
import BasicErrorPage from '@/components/custom-components/special-pages/basic-error-page'
import SpinnerPage from '@/components/custom-components/special-pages/spinner-page'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Form, FormField } from '@/components/ui/form'
import { trpc } from '@/server/client'
import {
  generateNewPasswordFormSchema,
  ResetPasswordFormData,
} from '@/server/routers/auth/auth.schema'
import { zodResolver } from '@hookform/resolvers/zod'
import { useTranslations } from 'next-intl'
import { useSearchParams } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { z } from 'zod'

export default function NewPasswordForm() {
  const authT = useTranslations('auth')
  const searchParams = useSearchParams()
  const token = searchParams.get('token')
  const {
    data: isTokenValid,
    isError,
    isLoading: isValidatingToken,
  } = trpc.auth.verifyPasswordToken.useQuery({
    token: token || '',
  })

  const resetPasswordMutation = trpc.auth.resetPassword.useMutation({
    onSuccess: () => {
      form.reset()
      toast.success(authT('password_reset_successful'))
    },
    onError: () => {
      form.reset()
      toast.error(authT('oops_error'))
    },
  })

  const resetPasswordFormSchema = generateNewPasswordFormSchema(authT)

  const form = useForm<z.infer<typeof resetPasswordFormSchema>>({
    resolver: zodResolver(resetPasswordFormSchema),
    defaultValues: {
      password: '',
      passwordConfirm: '',
    },
  })

  if (isValidatingToken) {
    return <SpinnerPage />
  }
  if (isError || !isTokenValid) {
    return (
      <BasicErrorPage
        title={authT('oops_error')}
        content={authT('reset_link_invalid_or_expired')}
        redirect={{ text: authT('get_new_link'), href: '/auth/resetPassword' }}
      />
    )
  }

  const handleSubmit = (values: ResetPasswordFormData) => {
    resetPasswordMutation.mutate({ ...values, token: token || '' })
  }

  return (
    <Card className="absolute left-1/2 top-1/2 w-full max-w-lg -translate-x-1/2 -translate-y-1/2 border-4 px-6">
      <CardHeader className="pb-2 text-2xl font-semibold">
        {authT('reset_your_password')}
      </CardHeader>
      <CardContent className="mt-6">
        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(handleSubmit)}
            className="space-y-6"
          >
            <FormField
              control={form.control}
              name="password"
              render={({ field }) => (
                <FormInput
                  disabled={resetPasswordMutation.isPending}
                  field={field}
                  type="password"
                  label={authT('new_password')}
                  placeholder={authT('password_example')}
                />
              )}
            />
            <FormField
              control={form.control}
              name="passwordConfirm"
              render={({ field }) => (
                <FormInput
                  disabled={resetPasswordMutation.isPending}
                  field={field}
                  type="password"
                  label={authT('password_confirm')}
                  placeholder={authT('password_example')}
                />
              )}
            />
            <Button
              disabled={resetPasswordMutation.isPending}
              type="submit"
              className="w-full"
            >
              {authT('reset_password')}
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  )
}
