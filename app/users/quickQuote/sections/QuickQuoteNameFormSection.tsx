import { FormInput } from '@/components/custom-components/forms/form-input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { FormField } from '@/components/ui/form'
import { FileText } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { useFormContext } from 'react-hook-form'

export function QuickQuoteNameFormSection() {
  const form = useFormContext()
  const quickQuoteT = useTranslations('users.quick_quote')

  return (
    <Card className="bg-transparent">
      <CardHeader className="relative flex flex-row items-center justify-center gap-2 border-b-2 bg-card">
        <FileText className="h-8 w-8" />
        <CardTitle className="!mt-0">{quickQuoteT('quote_name')}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6 pt-6">
        <div className="flex flex-col items-center gap-6">
          <FormField
            control={form.control}
            name="quickQuoteName"
            render={({ field }) => (
              <FormInput
                className="w-full lg:w-1/2"
                label={quickQuoteT('quote_name')}
                placeholder={quickQuoteT('enter_quote_name')}
                field={field}
                type="text"
              />
            )}
          />
        </div>
      </CardContent>
    </Card>
  )
}
