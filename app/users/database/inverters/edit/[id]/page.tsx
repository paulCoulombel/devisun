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
import { use, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { InverterForm } from '../../form'
import { generateInverterFormSchema, InverterFormData } from '../../formSchema'

interface EditInverterPageProps {
  params: Promise<{
    id: string
  }>
}

export default function EditInverterPage(props: EditInverterPageProps) {
  const params = use(props.params)
  const invertersT = useTranslations('users.data_base.inverters')
  const commonT = useTranslations('common')
  const router = useRouter()

  const inverterFormSchema = generateInverterFormSchema(commonT)

  const {
    data: inverter,
    isLoading,
    isError,
  } = trpc.inverter.getInverterById.useQuery({
    id: params.id,
  })
  const { data: existingInverters } = trpc.inverter.getInverterList.useQuery()

  const form = useForm<InverterFormData>({
    resolver: zodResolver(inverterFormSchema),
  })

  // Reset form when inverter data is loaded
  useEffect(() => {
    if (inverter) {
      form.reset({
        ...inverter,
      })
    }
  }, [inverter, form])

  const updateMutation = trpc.inverter.updateInverter.useMutation({
    onSuccess: () => {
      toast.success('Inverter has been updated successfully.')
      router.push('/users/database/inverters')
    },
    onError: () => {
      toast.error('An error occurred while updating the inverter.')
    },
  })

  const handleSubmit = async (data: InverterFormData) => {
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

  if (isError || !inverter) {
    return (
      <div className="text-center">
        <h1 className="mb-4 text-2xl font-bold text-destructive">
          {invertersT('no_inverter_found')}
        </h1>

        <Button asChild>
          <Link href="/users/database/inverters">{commonT('back')}</Link>
        </Button>
      </div>
    )
  }

  return (
    <div className="container mx-auto py-8">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">{invertersT('edit_inverter')}</h1>
          <p className="text-muted-foreground">
            {inverter.label + ' ' + inverter.model}
          </p>
        </div>
        <Button
          variant="outline"
          onClick={() => router.push('/users/database/inverters')}
        >
          {commonT('back')}
        </Button>
      </div>

      <Card>
        <CardContent className="p-6">
          <Form {...form}>
            <InverterForm
              onSubmit={handleSubmit}
              isLoading={updateMutation.isPending}
              submitText={commonT('edit')}
              existingInvertersLabels={Array.from(
                new Set(
                  existingInverters?.map((inverter) => inverter.label) || [],
                ),
              )}
            />
          </Form>
        </CardContent>
      </Card>
    </div>
  )
}
