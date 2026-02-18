'use client'
import BasicErrorPage from '@/components/custom-components/special-pages/basic-error-page'
import { DataTable } from '@/components/custom-components/tables/data-table'
import { generateSolarPanelColumns } from '@/components/custom-components/tables/solarPanels/database-columns'
import TableSkeleton from '@/components/custom-components/tables/tableSkeleton'
import { Button } from '@/components/ui/button'
import { Toaster } from '@/components/ui/sonner'
import { trpc } from '@/server/client'
import { useSession } from 'next-auth/react'
import { useTranslations } from 'next-intl'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'

export default function SolarPanelsPage() {
  const solarPanelsT = useTranslations('users.data_base.solar_panels')
  const commonT = useTranslations('common')
  const session = useSession()
  const router = useRouter()

  const {
    data: solarPanelsList,
    isLoading,
    refetch: refetchSolarPanels,
  } = trpc.solarPanel.getSolarPanelList.useQuery()

  const { mutate: deleteSolarPanelMutate } =
    trpc.solarPanel.deleteSolarPanel.useMutation({
      onMutate: () => {
        return toast.loading(commonT('loading'))
      },
      onSuccess: async (data, variables, toastId) => {
        await refetchSolarPanels()
        toast.success(solarPanelsT('solar_panel_has_been_deleted'), {
          id: toastId,
        })
      },
      onError: async (error, variables, toastId) => {
        await refetchSolarPanels()
        if (
          error.message ===
          'Cannot delete panel: it is referenced by existing quick quotes'
        ) {
          toast.error(
            solarPanelsT('cannot_delete_panel_referenced_by_quick_quotes'),
            {
              id: toastId,
            },
          )
        } else {
          toast.error(solarPanelsT('error_deleting_solar_panel'), {
            id: toastId,
          })
        }
      },
    })

  const handleDeleteSolarPanel = (id: string) => {
    deleteSolarPanelMutate({ id })
  }

  const handleEditSolarPanel = (id: string) => {
    router.push(`/users/database/solarPanels/edit/${id}`)
  }

  if (isLoading) {
    return <TableSkeleton rowsCount={6} />
  }
  if (!solarPanelsList) {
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
          <h1 className="text-3xl font-bold">{solarPanelsT('title')}</h1>
          <p className="text-muted-foreground">{solarPanelsT('description')}</p>
        </div>
        <Button onClick={() => router.push('/users/database/solarPanels/new')}>
          {solarPanelsT('new_panel')}
        </Button>
      </div>

      <DataTable
        columns={generateSolarPanelColumns(
          solarPanelsT,
          commonT,
          handleDeleteSolarPanel,
          handleEditSolarPanel,
          session.data?.user.role,
        )}
        commonT={commonT}
        data={solarPanelsList}
        filter={{
          columnToFilter: 'model',
          filterInputPlaceholder: solarPanelsT('filter_by_models'),
        }}
        noResultMessage={solarPanelsT('no_panel_found')}
        fixedFirstColumn
      />
      <Toaster richColors />
    </div>
  )
}
