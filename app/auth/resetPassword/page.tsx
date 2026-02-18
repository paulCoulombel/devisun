'use client'
import { FormInput } from '@/components/custom-components/forms/form-input'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
} from '@/components/ui/card'
import { Form, FormField } from '@/components/ui/form'
import { trpc } from '@/server/client'
import {
  generateSendPasswordTokenFormSchema,
  SendPasswordTokenInput,
} from '@/server/routers/auth/auth.schema'
import { zodResolver } from '@hookform/resolvers/zod'
import { useTranslations } from 'next-intl'
import Link from 'next/link'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { z } from 'zod'

export default function SendEmailResetPage() {
  const authT = useTranslations('auth')
  const resetInputSchema = generateSendPasswordTokenFormSchema(authT)

  const sendPasswordTokenMutation = trpc.auth.sendPasswordToken.useMutation({
    onSuccess: () => {
      toast.success(authT('email_sent_if_exists'))
    },
    onError: () => {
      toast.error(authT('oops_error'))
    },
  })

  const form = useForm<z.infer<typeof resetInputSchema>>({
    resolver: zodResolver(resetInputSchema),
  })

  const handleSubmit = (values: SendPasswordTokenInput) => {
    sendPasswordTokenMutation.mutate(values)
  }

  return (
    <Card className="absolute left-1/2 top-1/2 w-full max-w-md -translate-x-1/2 -translate-y-1/2 border-4 px-6">
      <CardHeader className="pb-2 text-2xl font-semibold">
        {authT('reset_your_password')}
      </CardHeader>
      <CardDescription className="px-6">
        {authT('reset_password_description')}
      </CardDescription>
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
                  disabled={sendPasswordTokenMutation.isPending}
                  field={field}
                  label={authT('email')}
                  placeholder={authT('email_example')}
                />
              )}
            />
            <Button
              disabled={sendPasswordTokenMutation.isPending}
              type="submit"
              className="w-full"
            >
              {authT('send_email')}
            </Button>
          </form>
        </Form>
        <Button
          size="sm"
          variant="link"
          asChild
          className="!mt-1 w-full px-0 pt-6 text-center font-normal"
        >
          <Link href="/auth/login">{authT('back_to_login')}</Link>
        </Button>
      </CardContent>
    </Card>
  )
}
