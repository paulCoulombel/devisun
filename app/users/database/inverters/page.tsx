'use client'
import BasicErrorPage from '@/components/custom-components/special-pages/basic-error-page'
import { DataTable } from '@/components/custom-components/tables/data-table'
import { generateInverterColumns } from '@/components/custom-components/tables/inverters/database-columns'
import TableSkeleton from '@/components/custom-components/tables/tableSkeleton'
import { Button } from '@/components/ui/button'
import { Toaster } from '@/components/ui/sonner'
import { trpc } from '@/server/client'
import { useSession } from 'next-auth/react'
import { useTranslations } from 'next-intl'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'

export default function InvertersPage() {
  const invertersT = useTranslations('users.data_base.inverters')
  const commonT = useTranslations('common')
  const session = useSession()
  const router = useRouter()

  const {
    data: invertersList,
    isLoading,
    refetch: refetchInverters,
  } = trpc.inverter.getInverterList.useQuery()

  const { mutate: deleteInverterMutate } =
    trpc.inverter.deleteInverter.useMutation({
      onMutate: () => {
        return toast.loading(commonT('loading'))
      },
      onSuccess: async (data, variables, toastId) => {
        await refetchInverters()
        toast.success(invertersT('inverter_has_been_deleted'), {
          id: toastId,
        })
      },
      onError: async (error, variables, toastId) => {
        await refetchInverters()
        if (
          error.message ===
          'Cannot delete inverter: it is referenced by existing quick quotes'
        ) {
          toast.error(
            invertersT('cannot_delete_inverter_referenced_by_quick_quotes'),
            {
              id: toastId,
            },
          )
        } else {
          toast.error(invertersT('error_deleting_inverter'), {
            id: toastId,
          })
        }
      },
    })

  const handleDeleteInverter = (id: string) => {
    deleteInverterMutate({ id })
  }

  const handleEditInverter = (id: string) => {
    router.push(`/users/database/inverters/edit/${id}`)
  }

  if (isLoading) {
    return <TableSkeleton rowsCount={6} />
  }
  if (!invertersList) {
    return (
      <BasicErrorPage
        title={commonT('oops_error')}
        content={commonT('unexpected_error')}
      />
    )
  }
  return (
    <div className="m-4">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">{invertersT('title')}</h1>
          <p className="text-muted-foreground">{invertersT('description')}</p>
        </div>
        <Button onClick={() => router.push('/users/database/inverters/new')}>
          {invertersT('new_inverter')}
        </Button>
      </div>

      <DataTable
        columns={generateInverterColumns(
          invertersT,
          commonT,
          handleDeleteInverter,
          handleEditInverter,
          session.data?.user.role,
        )}
        commonT={commonT}
        data={invertersList}
        filter={{
          columnToFilter: 'model',
          filterInputPlaceholder: invertersT('filter_by_models'),
        }}
        noResultMessage={invertersT('no_inverter_found')}
        fixedFirstColumn
      />
      <Toaster richColors />
    </div>
  )
}
