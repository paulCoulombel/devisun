'use client'

import { FormInput } from '@/components/custom-components/forms/form-input'
import { FormInputWithSuggestions } from '@/components/custom-components/forms/form-input-with-suggestions'
import { FormSwitch } from '@/components/custom-components/forms/form-switch'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { Button } from '@/components/ui/button'
import { FormField } from '@/components/ui/form'
import { TriangleAlert } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { useState } from 'react'
import { useFormContext } from 'react-hook-form'
import { InverterFormData } from './formSchema'

interface InverterFormProps {
  onSubmit: (data: InverterFormData) => Promise<void> | void
  isLoading?: boolean
  submitText?: string
  existingInvertersLabels: string[]
}

export function InverterForm({
  onSubmit,
  isLoading = false,
  submitText,
  existingInvertersLabels,
}: InverterFormProps) {
  const invertersT = useTranslations('users.data_base.inverters')
  const commonT = useTranslations('common')
  const form = useFormContext<InverterFormData>()
  const [pendingData, setPendingData] = useState<InverterFormData | null>(null)
  const [isConfirmDialogOpen, setIsConfirmDialogOpen] = useState(false)
  const verifyConfirmationOnSubmit = (formData: InverterFormData) => {
    if (!existingInvertersLabels.includes(formData.label)) {
      setPendingData(formData)
      setIsConfirmDialogOpen(true)
    } else {
      onSubmit(formData)
    }
  }
  const handleConfirm = () => {
    if (pendingData) {
      onSubmit(pendingData)
      setPendingData(null)
    }
    setIsConfirmDialogOpen(false)
  }
  return (
    <>
      <form
        onSubmit={form.handleSubmit(verifyConfirmationOnSubmit)}
        className="space-y-6"
      >
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <FormField
            control={form.control}
            name="label"
            render={({ field }) => (
              <FormInputWithSuggestions
                label={invertersT('label')}
                field={field}
                inputPlaceholder={invertersT('label_placeholder')}
                suggestions={existingInvertersLabels.map((label) => ({
                  label,
                  value: label,
                }))}
                filterSuggestionsWithInput
                showSuggestionsValues={false}
              />
            )}
          />
          <FormField
            control={form.control}
            name="model"
            render={({ field }) => (
              <FormInput
                label={invertersT('model')}
                placeholder={invertersT('model_placeholder')}
                field={field}
              />
            )}
          />

          <FormField
            control={form.control}
            name="isMicroInverter"
            render={({ field }) => (
              <FormSwitch
                label={invertersT('micro_inverter')}
                field={field}
                description={invertersT('micro_inverter_description')}
                onCheckedChange={(checked) => {
                  if (checked) {
                    form.setValue('entry', 1)
                  }
                }}
              />
            )}
          />

          <FormField
            control={form.control}
            name="entry"
            render={({ field }) => (
              <FormInput
                readOnly={form.watch('isMicroInverter')}
                label={invertersT('entry')}
                placeholder={invertersT('entry_placeholder')}
                field={field}
                type="number"
              />
            )}
          />

          <FormField
            control={form.control}
            name="stringPerEntry"
            render={({ field }) => (
              <FormInput
                label={invertersT('string_per_entry')}
                placeholder={invertersT('string_per_entry_placeholder')}
                field={field}
                type="number"
              />
            )}
          />

          <FormField
            control={form.control}
            name="currentMPP"
            render={({ field }) => (
              <FormInput
                label={`${invertersT('current_mpp')} (A)`}
                placeholder={invertersT('current_mpp_placeholder')}
                field={field}
                type="number"
                step="0.01"
              />
            )}
          />

          <FormField
            control={form.control}
            name="tensionMPPMin"
            render={({ field }) => (
              <FormInput
                label={`${invertersT('tension_mpp_min')} (V)`}
                placeholder={invertersT('tension_mpp_min_placeholder')}
                field={field}
                type="number"
                step="0.01"
              />
            )}
          />

          <FormField
            control={form.control}
            name="tensionMPPMax"
            render={({ field }) => (
              <FormInput
                label={`${invertersT('tension_mpp_max')} (V)`}
                placeholder={invertersT('tension_mpp_max_placeholder')}
                field={field}
                type="number"
                step="0.01"
              />
            )}
          />

          <FormField
            control={form.control}
            name="guarantee"
            render={({ field }) => (
              <FormInput
                label={`${invertersT('guarantee')} (${commonT('years')})`}
                placeholder={invertersT('guarantee_placeholder')}
                field={field}
                type="number"
              />
            )}
          />

          <FormField
            control={form.control}
            name="yield"
            render={({ field }) => (
              <FormInput
                label={`${invertersT('yield')} (0-1)`}
                placeholder={invertersT('yield_placeholder')}
                field={field}
                type="number"
                step="0.001"
                min="0"
                max="1"
              />
            )}
          />

          <FormField
            control={form.control}
            name="power"
            render={({ field }) => (
              <FormInput
                label={`${invertersT('power')} (kW)`}
                placeholder={invertersT('power_placeholder')}
                field={field}
                type="number"
                step="0.01"
              />
            )}
          />

          <FormField
            control={form.control}
            name="price"
            render={({ field }) => (
              <FormInput
                label={`${invertersT('price')} (€)`}
                placeholder={invertersT('price_placeholder')}
                description={invertersT('price_description')}
                field={field}
                type="number"
                step="0.01"
              />
            )}
          />

          <FormField
            control={form.control}
            name="mark"
            render={({ field }) => (
              <FormInput
                label={`${invertersT('mark')} (1-20)`}
                placeholder={invertersT('mark_placeholder')}
                description={invertersT('mark_description')}
                field={field}
                type="number"
                min="1"
                max="20"
              />
            )}
          />
        </div>

        <div className="flex justify-end">
          <Button type="submit" disabled={isLoading}>
            {isLoading ? commonT('loading') : submitText || commonT('save')}
          </Button>
        </div>
      </form>
      <AlertDialog
        open={isConfirmDialogOpen}
        onOpenChange={setIsConfirmDialogOpen}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <TriangleAlert className="h-6 w-6" />
              {commonT('warning')}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {invertersT('new_inverter_label_warning')}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{commonT('cancel')}</AlertDialogCancel>
            <AlertDialogAction onClick={handleConfirm}>
              {commonT('confirm')}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}
