'use client'

import { FormInput } from '@/components/custom-components/forms/form-input'
import { FormSwitch } from '@/components/custom-components/forms/form-switch'
import { Button } from '@/components/ui/button'
import { Form, FormField } from '@/components/ui/form'
import { useTranslations } from 'next-intl'
import { useFormContext } from 'react-hook-form'
import { SolarPanelFormData } from './formSchema'

interface SolarPanelFormProps {
  onSubmit: (data: SolarPanelFormData) => Promise<void> | void
  isLoading?: boolean
  submitText?: string
}

export function SolarPanelForm({
  onSubmit,
  isLoading = false,
  submitText,
}: SolarPanelFormProps) {
  const solarPanelsT = useTranslations('users.data_base.solar_panels')
  const commonT = useTranslations('common')
  const form = useFormContext<SolarPanelFormData>()

  const handleSubmit = form.handleSubmit(onSubmit)

  return (
    <Form {...form}>
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {/* Model */}
          <FormField
            control={form.control}
            name="model"
            render={({ field }) => (
              <FormInput
                field={field}
                label={solarPanelsT('form_model_label')}
                placeholder={solarPanelsT('form_model_placeholder')}
              />
            )}
          />

          {/* Label */}
          <FormField
            control={form.control}
            name="label"
            render={({ field }) => (
              <FormInput
                field={field}
                label={solarPanelsT('form_label_label')}
                placeholder={solarPanelsT('form_label_placeholder')}
              />
            )}
          />

          {/* Power */}
          <FormField
            control={form.control}
            name="power"
            render={({ field }) => (
              <FormInput
                field={field}
                label={solarPanelsT('form_power_label')}
                placeholder={solarPanelsT('form_power_placeholder')}
                type="number"
                onWheel={(e) => e.currentTarget.blur()}
                min={0}
                step="0.001"
              />
            )}
          />

          {/* X Dimension */}
          <FormField
            control={form.control}
            name="xDimension"
            render={({ field }) => (
              <FormInput
                field={field}
                label={solarPanelsT('form_x_dimension_label')}
                placeholder={solarPanelsT('form_x_dimension_placeholder')}
                type="number"
                onWheel={(e) => e.currentTarget.blur()}
                min={0}
                step="0.001"
              />
            )}
          />

          {/* Y Dimension */}
          <FormField
            control={form.control}
            name="yDimension"
            render={({ field }) => (
              <FormInput
                field={field}
                label={solarPanelsT('form_y_dimension_label')}
                placeholder={solarPanelsT('form_y_dimension_placeholder')}
                type="number"
                onWheel={(e) => e.currentTarget.blur()}
                min={0}
                step="0.001"
              />
            )}
          />

          {/* Voltage */}
          <FormField
            control={form.control}
            name="tension"
            render={({ field }) => (
              <FormInput
                field={field}
                label={solarPanelsT('form_tension_label')}
                placeholder={solarPanelsT('form_tension_placeholder')}
                type="number"
                onWheel={(e) => e.currentTarget.blur()}
                min={0}
                step="0.001"
              />
            )}
          />

          {/* Current */}
          <FormField
            control={form.control}
            name="current"
            render={({ field }) => (
              <FormInput
                field={field}
                label={solarPanelsT('form_current_label')}
                placeholder={solarPanelsT('form_current_placeholder')}
                type="number"
                onWheel={(e) => e.currentTarget.blur()}
                min={0}
                step="0.001"
              />
            )}
          />

          {/* Yield */}
          <FormField
            control={form.control}
            name="yield"
            render={({ field }) => (
              <FormInput
                field={field}
                label={solarPanelsT('form_yield_label') + ' (0-1)'}
                placeholder={solarPanelsT('form_yield_placeholder')}
                description={solarPanelsT('form_yield_description')}
                type="number"
                onWheel={(e) => e.currentTarget.blur()}
                min={0}
                max={1}
                step="0.001"
              />
            )}
          />

          {/* Weight */}
          <FormField
            control={form.control}
            name="weight"
            render={({ field }) => (
              <FormInput
                field={field}
                label={solarPanelsT('form_weight_label')}
                placeholder={solarPanelsT('form_weight_placeholder')}
                type="number"
                onWheel={(e) => e.currentTarget.blur()}
                min={0}
                step="0.001"
              />
            )}
          />

          {/* Material Guarantee */}
          <FormField
            control={form.control}
            name="materialGuarantee"
            render={({ field }) => (
              <FormInput
                field={field}
                label={solarPanelsT('form_material_guarantee_label')}
                placeholder={solarPanelsT(
                  'form_material_guarantee_placeholder',
                )}
                type="number"
                onWheel={(e) => e.currentTarget.blur()}
                min={0}
              />
            )}
          />

          {/* Production Guarantee */}
          <FormField
            control={form.control}
            name="productionGuarantee"
            render={({ field }) => (
              <FormInput
                field={field}
                label={solarPanelsT('form_production_guarantee_label')}
                placeholder={solarPanelsT(
                  'form_production_guarantee_placeholder',
                )}
                type="number"
                onWheel={(e) => e.currentTarget.blur()}
                min={0}
              />
            )}
          />

          {/* Price */}
          <FormField
            control={form.control}
            name="price"
            render={({ field }) => (
              <FormInput
                field={field}
                label={solarPanelsT('form_price_label')}
                placeholder={solarPanelsT('form_price_placeholder')}
                description={solarPanelsT('form_price_description')}
                type="number"
                onWheel={(e) => e.currentTarget.blur()}
                min={0}
                step="0.001"
              />
            )}
          />
          {/* Rating */}
          <FormField
            control={form.control}
            name="mark"
            render={({ field }) => (
              <FormInput
                field={field}
                label={solarPanelsT('form_mark_label')}
                placeholder={solarPanelsT('form_mark_placeholder')}
                description={solarPanelsT('form_mark_description')}
                type="number"
                onWheel={(e) => e.currentTarget.blur()}
                min={1}
                max={20}
              />
            )}
          />
          {/* Bifacial - Switch */}
          <FormField
            control={form.control}
            name="bifacial"
            render={({ field }) => (
              <FormSwitch
                field={field}
                label={solarPanelsT('form_bifacial_label')}
                description={solarPanelsT('form_bifacial_description')}
              />
            )}
          />
        </div>

        {/* Submit button */}
        <Button type="submit" className="w-full" disabled={isLoading}>
          {isLoading ? commonT('loading') : submitText || commonT('save')}
        </Button>
      </form>
    </Form>
  )
}
