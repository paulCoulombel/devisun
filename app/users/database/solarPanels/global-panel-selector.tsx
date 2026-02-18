'use client'

import { Combobox } from '@/components/ui/combo-box'
import { FormDescription, FormItem, FormLabel } from '@/components/ui/form'
import { trpc } from '@/server/client'
import { useTranslations } from 'next-intl'
import { useFormContext } from 'react-hook-form'
import { SolarPanelFormData } from './formSchema'

interface GlobalPanelSelectorProps {
  className?: string
}

interface GlobalDataPanel {
  id: string
  model: string
  label: string
  power: number
  xDimension: number
  yDimension: number
  tension: number
  current: number
  yield: number
  bifacial: boolean
  weight: number
  materialGuarantee: number
  productionGuarantee: number
}

export function GlobalPanelSelector({ className }: GlobalPanelSelectorProps) {
  const t = useTranslations('users.data_base.solar_panels')
  const form = useFormContext<SolarPanelFormData>()

  const { data: globalPanels, isLoading } =
    trpc.solarPanel.getGlobalDataPanels.useQuery()

  const options =
    globalPanels?.map((panel: GlobalDataPanel) => ({
      value: panel.id,
      label: `${panel.model} - ${panel.label} (${panel.power}Wc)`,
    })) ?? []

  const handleSelectionChange = (selectedId: string) => {
    if (!selectedId || !globalPanels) return

    const selectedPanel = globalPanels.find(
      (panel: GlobalDataPanel) => panel.id === selectedId,
    )
    if (!selectedPanel) return

    // Fill all common fields
    form.setValue('model', selectedPanel.model)
    form.setValue('label', selectedPanel.label)
    form.setValue('power', selectedPanel.power)
    form.setValue('xDimension', selectedPanel.xDimension)
    form.setValue('yDimension', selectedPanel.yDimension)
    form.setValue('tension', selectedPanel.tension)
    form.setValue('current', selectedPanel.current)
    form.setValue('yield', selectedPanel.yield)
    form.setValue('bifacial', selectedPanel.bifacial)
    form.setValue('weight', selectedPanel.weight)
    form.setValue('materialGuarantee', selectedPanel.materialGuarantee)
    form.setValue('productionGuarantee', selectedPanel.productionGuarantee)
  }

  return (
    <FormItem className={className}>
      <FormLabel className="text-lg">
        {t('select_global_panel_label')}
      </FormLabel>
      <Combobox
        options={options}
        onValueChange={handleSelectionChange}
        placeholder={t('select_global_panel_placeholder')}
        searchPlaceholder={t('select_global_panel_search_placeholder')}
        emptyMessage={t('select_global_panel_empty_message')}
        disabled={isLoading}
        filterOnLabel
      />
      <FormDescription>{t('select_global_panel_description')}</FormDescription>
    </FormItem>
  )
}
