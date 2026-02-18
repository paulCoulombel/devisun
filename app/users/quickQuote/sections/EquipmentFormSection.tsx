import { FormInput } from '@/components/custom-components/forms/form-input'
import { FormSelect } from '@/components/custom-components/forms/form-select'
import TernarySlider from '@/components/custom-components/ternary-slider/ternary-slider'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { FormField } from '@/components/ui/form'
import { WantedCoefficients } from '@/objects/type'
import { trpc } from '@/server/client'
import { Wrench } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { MutableRefObject } from 'react'
import { useFormContext } from 'react-hook-form'

export type EquipmentFormSectionProps = {
  ternarySliderRef?: MutableRefObject<{
    getCoefficients: () => WantedCoefficients
  } | null>
}

export function EquipmentFormSection({
  ternarySliderRef,
}: EquipmentFormSectionProps) {
  const form = useFormContext()
  const quickQuoteT = useTranslations('users.quick_quote')
  const { data: structureList } = trpc.structure.getStructureList.useQuery()

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-center gap-2 border-b-2">
        <Wrench className="h-8 w-8" />
        <CardTitle className="!mt-0">{quickQuoteT('equipment')}</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col p-6">
        <div className="space-y-2 lg:grid lg:grid-cols-2 lg:gap-6 lg:space-y-0">
          <FormField
            control={form.control}
            name="cableDistance"
            render={({ field }) => (
              <FormInput
                description={quickQuoteT('ac_cable_distance_description')}
                label={quickQuoteT('ac_cable_distance')}
                placeholder="15"
                field={field}
                type="number"
                onWheel={(e) => e.currentTarget.blur()}
                className="w-full"
              />
            )}
          />
          <FormField
            control={form.control}
            name="structureId"
            render={({ field }) => (
              <FormSelect
                field={field}
                options={structureList?.map((structure) => ({
                  label: structure.label,
                  value: structure.id,
                }))}
                label={quickQuoteT('structure_label')}
                placeholder={quickQuoteT('select_structure_label')}
              />
            )}
          />
        </div>
        <TernarySlider
          ref={ternarySliderRef}
          containerClassName="flex flex-col items-center py-6 lg:grid lg:grid-cols-2 w-full"
          triangleClassName="w-full"
          coefsContainerClassName="mt-4 flex w-full flex-col justify-center gap-4 md:flex-row lg:mt-0 lg:h-full lg:flex-col lg:justify-center lg:px-4"
        ></TernarySlider>
      </CardContent>
    </Card>
  )
}
