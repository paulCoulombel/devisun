'use client'

import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Form } from '@/components/ui/form'
import { Skeleton } from '@/components/ui/skeleton'
import { trpc } from '@/server/client'
import { zodResolver } from '@hookform/resolvers/zod'
import { useTranslations } from 'next-intl'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, use } from 'react'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { SolarPanelForm } from '../../form'
import {
  generateSolarPanelFormSchema,
  SolarPanelFormData,
} from '../../formSchema'

interface EditSolarPanelPageProps {
  params: Promise<{
    id: string
  }>
}

export default function EditSolarPanelPage(props: EditSolarPanelPageProps) {
  const params = use(props.params)
  const commonT = useTranslations('common')
  const solarPanelsT = useTranslations('users.data_base.solar_panels')
  const router = useRouter()

  const solarPanelFormSchema = generateSolarPanelFormSchema(
    commonT,
    solarPanelsT,
  )

  const {
    data: panel,
    isLoading,
    isError,
  } = trpc.solarPanel.getSolarPanelById.useQuery({
    id: params.id,
  })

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

  // Reset form when panel data is loaded
  useEffect(() => {
    if (panel) {
      form.reset({
        model: panel.model,
        label: panel.label,
        power: panel.power,
        xDimension: panel.xDimension,
        yDimension: panel.yDimension,
        price: panel.price,
        tension: panel.tension,
        current: panel.current,
        yield: panel.yield,
        bifacial: panel.bifacial,
        weight: panel.weight,
        materialGuarantee: panel.materialGuarantee,
        productionGuarantee: panel.productionGuarantee,
        mark: panel.mark,
      })
    }
  }, [panel, form])

  const updateMutation = trpc.solarPanel.updateSolarPanel.useMutation({
    onSuccess: () => {
      toast.success('Solar panel has been updated successfully.')
      router.push('/users/database/solarPanels')
    },
    onError: () => {
      toast.error('An error occurred while updating the panel.')
    },
  })

  const handleSubmit = async (data: SolarPanelFormData) => {
    updateMutation.mutate({
      id: params.id,
      ...data,
    })
  }

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <Skeleton className="h-6 w-32" />
          <Skeleton className="h-4 w-64" />
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <Skeleton className="h-20 w-full" />
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              {Array.from({ length: 8 }).map((_, i) => (
                <Skeleton key={i} className="h-20 w-full" />
              ))}
            </div>
          </div>
        </CardContent>
      </Card>
    )
  }

  if (isError || !panel) {
    return (
      <div className="text-center">
        <h1 className="mb-4 text-2xl font-bold text-destructive">
          {solarPanelsT('no_panel_found')}
        </h1>

        <Button variant="outline" asChild>
          <Link href="/users/database/solarPanels">{commonT('back')}</Link>
        </Button>
      </div>
    )
  }

  return (
    <div className="container mx-auto py-8">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">{solarPanelsT('edit_panel')}</h1>
          <p className="text-muted-foreground">
            {panel.label + ' ' + panel.model}
          </p>
        </div>
        <Button variant="outline" asChild>
          <Link href="/users/database/solarPanels">{commonT('back')}</Link>
        </Button>
      </div>

      <Card>
        <CardContent className="p-6">
          <Form {...form}>
            <SolarPanelForm
              onSubmit={handleSubmit}
              isLoading={updateMutation.isPending}
              submitText={commonT('edit')}
            />
          </Form>
        </CardContent>
      </Card>
    </div>
  )
}
