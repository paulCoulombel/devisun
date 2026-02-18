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
import { InverterForm } from '../form'
import { generateInverterFormSchema, InverterFormData } from '../formSchema'
import { GlobalInverterSelector } from '../global-inverter-selector'

export default function NewInverterPage() {
  const invertersT = useTranslations('users.data_base.inverters')
  const commonT = useTranslations('common')
  const router = useRouter()

  const inverterFormSchema = generateInverterFormSchema(commonT)

  const form = useForm<InverterFormData>({
    resolver: zodResolver(inverterFormSchema),
  })

  const createMutation = trpc.inverter.createInverter.useMutation({
    onSuccess: () => {
      toast.success('Inverter has been created successfully.')
      router.push('/users/database/inverters')
    },
    onError: () => {
      toast.error('An error occurred while creating the inverter.')
    },
  })

  const { data: existingInverters } = trpc.inverter.getInverterList.useQuery()
  const handleSubmit = async (data: InverterFormData) => {
    createMutation.mutate(data)
  }

  return (
    <div className="container mx-auto py-8">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">{invertersT('new_inverter')}</h1>
          <p className="text-muted-foreground">
            {invertersT('add_new_inverter_to_catalog')}
          </p>
        </div>
        <Button
          variant="outline"
          onClick={() => router.push('/users/database/inverters')}
        >
          {commonT('back')}
        </Button>
      </div>

      <Card className="bg-transparent">
        <Form {...form}>
          <CardHeader className="border border-b-primary bg-primary/15">
            <GlobalInverterSelector className="my-6" />
          </CardHeader>
          <CardContent>
            <div className="mt-6">
              <InverterForm
                onSubmit={handleSubmit}
                isLoading={createMutation.isPending}
                submitText={invertersT('create_inverter')}
                existingInvertersLabels={Array.from(
                  new Set(
                    existingInverters?.map((inverter) => inverter.label) || [],
                  ),
                )}
              />
            </div>
          </CardContent>
        </Form>
      </Card>
    </div>
  )
}
