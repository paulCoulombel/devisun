'use client'
import BasicErrorPage from '@/components/custom-components/special-pages/basic-error-page'
import { DataTable } from '@/components/custom-components/tables/data-table'
import { generateContactFormColumns } from '@/components/custom-components/tables/contactInformation/database-columns'
import TableSkeleton from '@/components/custom-components/tables/tableSkeleton'
import { Toaster } from '@/components/ui/sonner'
import { trpc } from '@/server/client'
import { useTranslations } from 'next-intl'

export default function ContactInformationPage() {
  const contactInformationT = useTranslations('admin.contact_information')
  const commonT = useTranslations('common')

  const {
    data: contactInformationList,
    isLoading,
    refetch,
  } = trpc.contactForm.getAllContactInformation.useQuery()

  const { mutate: markAsContacted } =
    trpc.contactForm.markContactInformationAsContacted.useMutation({
      onSuccess: () => {
        refetch()
      },
    })

  const { mutate: deleteContactInformation } =
    trpc.contactForm.deleteContactInformation.useMutation({
      onSuccess: () => {
        refetch()
      },
    })

  if (isLoading) {
    return <TableSkeleton rowsCount={6} />
  }
  if (!contactInformationList) {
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
          <h1 className="text-3xl font-bold">{contactInformationT('title')}</h1>
          <p className="text-muted-foreground">
            {contactInformationT('description')}
          </p>
        </div>
      </div>

      <DataTable
        columns={generateContactFormColumns({
          commonT,
          contactInformationT,
          onContacted: (id: string) => markAsContacted({ id }),
          onDelete: (id: string) => deleteContactInformation({ id }),
        })}
        commonT={commonT}
        data={contactInformationList}
        filter={{
          columnToFilter: 'lastName',
          filterInputPlaceholder: contactInformationT('filter_by_name'),
        }}
        noResultMessage={contactInformationT('no_contact_information_found')}
        fixedFirstColumn
      />
      <Toaster richColors />
    </div>
  )
}
