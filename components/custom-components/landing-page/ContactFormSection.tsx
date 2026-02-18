'use client'

import { FormInput } from '@/components/custom-components/forms/form-input'
import { FormTextArea } from '@/components/custom-components/forms/form-textarea'
import { Button } from '@/components/ui/button'
import { Form, FormField } from '@/components/ui/form'
import { trpc } from '@/server/client'
import { zodResolver } from '@hookform/resolvers/zod'
import { useTranslations } from 'next-intl'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { toast, Toaster } from 'sonner'

export function generateContactFormSchema(t: (key: string) => string) {
  return z.object({
    firstName: z.string().min(1, t('common.required_field')),
    lastName: z.string().min(1, t('common.required_field')),
    email: z
      .string()
      .min(1, t('common.required_field'))
      .email(t('auth.invalid_email')),
    phone: z.string().min(1, t('common.required_field')),
    additionalInformation: z.string().optional(),
    companyName: z.string().min(1, t('common.required_field')),
  })
}

export type ContactFormData = z.infer<
  ReturnType<typeof generateContactFormSchema>
>

export default function LandingPageContactForm() {
  const t = useTranslations()
  const contactSchema = generateContactFormSchema(t)

  const form = useForm<ContactFormData>({
    resolver: zodResolver(contactSchema),
    defaultValues: {
      firstName: '',
      companyName: '',
      lastName: '',
      email: '',
      phone: '',
      additionalInformation: '',
    },
  })

  const { mutate, isPending } = trpc.contactForm.saveContactForm.useMutation({
    onSuccess: () => {
      toast.success(t('landing_page.contact_form.success_message'))
      form.reset()
    },
  })

  const onSubmit = (data: ContactFormData) => {
    mutate(data)
  }

  return (
    <section id="contact-form" className="px-4 py-20">
      <div className="mx-auto max-w-2xl">
        <div className="mb-12 text-center">
          <h2 className="mb-4 text-4xl font-bold">
            {t('landing_page.contact_form.title')}
          </h2>
          <p className="text-lg">{t('landing_page.contact_form.subtitle')}</p>
        </div>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="companyName"
              render={({ field }) => (
                <FormInput
                  field={field}
                  label={t('landing_page.contact_form.company_name')}
                  placeholder={'SAS XXX'}
                  type="text"
                />
              )}
            />

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
              <FormField
                control={form.control}
                name="firstName"
                render={({ field }) => (
                  <FormInput
                    field={field}
                    label={t('landing_page.contact_form.first_name')}
                    placeholder={t(
                      'landing_page.contact_form.first_name_placeholder',
                    )}
                  />
                )}
              />
              <FormField
                control={form.control}
                name="lastName"
                render={({ field }) => (
                  <FormInput
                    field={field}
                    label={t('landing_page.contact_form.last_name')}
                    placeholder={t(
                      'landing_page.contact_form.last_name_placeholder',
                    )}
                  />
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormInput
                  field={field}
                  label={t('landing_page.contact_form.email')}
                  placeholder={t('landing_page.contact_form.email_placeholder')}
                  type="email"
                />
              )}
            />

            <FormField
              control={form.control}
              name="phone"
              render={({ field }) => (
                <FormInput
                  field={field}
                  label={t('landing_page.contact_form.phone')}
                  placeholder={t('landing_page.contact_form.phone_placeholder')}
                  type="tel"
                />
              )}
            />

            <FormField
              control={form.control}
              name="additionalInformation"
              render={({ field }) => (
                <FormTextArea
                  field={field}
                  label={t('landing_page.contact_form.additional_information')}
                  placeholder={t(
                    'landing_page.contact_form.additional_information_placeholder',
                  )}
                  rows={4}
                />
              )}
            />

            <Button disabled={isPending} type="submit" className="w-full">
              {t('landing_page.contact_form.submit')}
            </Button>
          </form>
        </Form>
      </div>
      <Toaster richColors />
    </section>
  )
}
