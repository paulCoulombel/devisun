'use client'

import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Form } from '@/components/ui/form'
import { trpc } from '@/server/client'
import { zodResolver } from '@hookform/resolvers/zod'
import { useTranslations } from 'next-intl'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { SolarPanelForm } from '../form'
import { generateSolarPanelFormSchema, SolarPanelFormData } from '../formSchema'
import { GlobalPanelSelector } from '../global-panel-selector'

export default function NewSolarPanelPage() {
  const solarPanelsT = useTranslations('users.data_base.solar_panels')
  const commonT = useTranslations('common')
  const router = useRouter()

  const solarPanelFormSchema = generateSolarPanelFormSchema(
    commonT,
    solarPanelsT,
  )

  const form = useForm<SolarPanelFormData>({
    resolver: zodResolver(solarPanelFormSchema),
    defaultValues: {
      model: '',
      label: '',
      power: '' as unknown as number,
      xDimension: '' as unknown as number,
      yDimension: '' as unknown as number,
      price: '' as unknown as number,
      tension: '' as unknown as number,
      current: '' as unknown as number,
      yield: '' as unknown as number,
      bifacial: false,
      weight: '' as unknown as number,
      materialGuarantee: '' as unknown as number,
      productionGuarantee: '' as unknown as number,
      mark: '' as unknown as number,
    },
  })

  const createMutation = trpc.solarPanel.createSolarPanel.useMutation({
    onSuccess: () => {
      toast.success('Solar panel has been created successfully.')
      router.push('/users/database/solarPanels')
    },
    onError: () => {
      toast.error('An error occurred while creating the panel.')
    },
  })

  const handleSubmit = async (data: SolarPanelFormData) => {
    createMutation.mutate(data)
  }

  return (
    <div className="container mx-auto py-8">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">{solarPanelsT('new_panel')}</h1>
          <p className="text-muted-foreground">
            {solarPanelsT('Add_new_panel_to_catalog')}
          </p>
        </div>
        <Button
          variant="outline"
          onClick={() => router.push('/users/database/solarPanels')}
        >
          {commonT('back')}
        </Button>
      </div>

      <Card className="bg-transparent">
        <Form {...form}>
          <CardHeader className="border border-b-primary bg-primary/15">
            <GlobalPanelSelector className="my-6" />
          </CardHeader>
          <CardContent>
            <div className="mt-6">
              <SolarPanelForm
                onSubmit={handleSubmit}
                isLoading={createMutation.isPending}
                submitText={solarPanelsT('create_panel')}
              />
            </div>
          </CardContent>
        </Form>
      </Card>
    </div>
  )
}
