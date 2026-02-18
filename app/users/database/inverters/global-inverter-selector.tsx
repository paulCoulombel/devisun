'use client'

import { Combobox } from '@/components/ui/combo-box'
import { FormDescription, FormItem, FormLabel } from '@/components/ui/form'
import { trpc } from '@/server/client'
import { GlobalDataInverter } from '@prisma/client'
import { useTranslations } from 'next-intl'
import { useFormContext } from 'react-hook-form'
import { InverterFormData } from './formSchema'

interface GlobalInverterSelectorProps {
  className?: string
}

type GlobalInverter = Pick<
  GlobalDataInverter,
  | 'id'
  | 'model'
  | 'label'
  | 'entry'
  | 'stringPerEntry'
  | 'currentMPP'
  | 'tensionMPPMin'
  | 'tensionMPPMax'
  | 'guarantee'
  | 'yield'
  | 'power'
  | 'isMicroInverter'
>

export function GlobalInverterSelector({
  className,
}: GlobalInverterSelectorProps) {
  const invertersT = useTranslations('users.data_base.inverters')
  const form = useFormContext<InverterFormData>()

  const { data: globalInverters, isLoading } =
    trpc.inverter.getGlobalDataInverters.useQuery()

  const options =
    globalInverters?.map((inverter: GlobalInverter) => ({
      value: inverter.id,
      label: `${inverter.label} - ${inverter.model} (${inverter.power}kW) ${inverter.isMicroInverter ? '- Micro' : ''}`,
    })) ?? []

  const handleSelectionChange = (selectedId: string) => {
    if (!selectedId || !globalInverters) return

    const selectedInverter = globalInverters.find(
      (inverter: GlobalInverter) => inverter.id === selectedId,
    )
    if (!selectedInverter) return

    // Fill all common fields
    form.reset(selectedInverter)
  }

  return (
    <FormItem className={className}>
      <FormLabel className="text-lg">
        {invertersT('select_global_inverter_label')}
      </FormLabel>
      <Combobox
        options={options}
        onValueChange={handleSelectionChange}
        placeholder={invertersT('select_global_inverter_placeholder')}
        searchPlaceholder={invertersT(
          'select_global_inverter_search_placeholder',
        )}
        emptyMessage={invertersT('select_global_inverter_empty_message')}
        disabled={isLoading}
        filterOnLabel
      />
      <FormDescription>
        {invertersT('select_global_inverter_description')}
      </FormDescription>
    </FormItem>
  )
}
