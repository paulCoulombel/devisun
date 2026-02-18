'use client'
import { DataTable } from '@/components/custom-components/tables/data-table'
import { generateQuickQuoteColumns } from '@/components/custom-components/tables/quickQuotes/quickQuotes-columns'
import TableSkeleton from '@/components/custom-components/tables/tableSkeleton'
import { Toaster } from '@/components/ui/sonner'
import { trpc } from '@/server/client'
import { useSession } from 'next-auth/react'
import { useTranslations } from 'next-intl'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { toast } from 'sonner'
export default function MadeQuickQuotesPage() {
  const commonT = useTranslations('common')
  const quickQuoteT = useTranslations('users.quick_quote')
  const router = useRouter()
  const { data: quickQuoteHeaderList, isFetching } =
    trpc.globalDR.getQuickQuoteHeaderList.useQuery()

  const [quickQuoteHeaderListState, setQuickQuoteHeaderListState] =
    useState(quickQuoteHeaderList)

  useEffect(() => {
    setQuickQuoteHeaderListState(quickQuoteHeaderList)
  }, [quickQuoteHeaderList])
  const redirectOnQuickQuoteFinalPage = (quickQuoteId: string) => {
    const quickQuoteIndex = quickQuoteHeaderListState?.findIndex(
      (qq) => qq.id === quickQuoteId,
    )
    if (
      quickQuoteIndex !== undefined &&
      quickQuoteHeaderListState !== undefined
    ) {
      router.push(
        quickQuoteHeaderListState[quickQuoteIndex].frozen
          ? `/users/madeQuickQuotes/frozen/${quickQuoteId}`
          : `/users/madeQuickQuotes/dynamic/${quickQuoteId}`,
      )
    }
  }
  const freezeQuickQuoteMutate = trpc.globalDR.freezeQuickQuote.useMutation()
  const deleteQuickQuoteMutate = trpc.globalDR.deleteQuickQuote.useMutation()

  const freezeQuickQuote = async (quickQuoteId: string) => {
    toast.promise(
      async () => {
        const frozenQuickQuoteId = await freezeQuickQuoteMutate.mutateAsync({
          quickQuoteId,
        })
        const quickQuoteIndex = quickQuoteHeaderListState?.findIndex(
          (qq) => qq.id === quickQuoteId,
        )
        if (quickQuoteIndex !== undefined && quickQuoteHeaderListState) {
          const newQuickQuoteHeaderList = [...quickQuoteHeaderListState]
          newQuickQuoteHeaderList[quickQuoteIndex] = {
            ...newQuickQuoteHeaderList[quickQuoteIndex],
            frozen: true,
            id: frozenQuickQuoteId,
          }

          setQuickQuoteHeaderListState(newQuickQuoteHeaderList)
        }
      },
      {
        loading: commonT('loading'),
        success: quickQuoteT('quick_quote_has_been_frozen'),
        error: quickQuoteT('error_freezing_quick_quote'),
      },
    )
  }
  const deleteQuickQuote = async (quickQuoteId: string) => {
    toast.promise(
      async () => {
        const quickQuoteIndex = quickQuoteHeaderListState?.findIndex(
          (qq) => qq.id === quickQuoteId,
        )
        if (quickQuoteIndex !== undefined && quickQuoteHeaderListState) {
          await deleteQuickQuoteMutate.mutateAsync({
            quickQuoteId,
            isFrozen: quickQuoteHeaderListState[quickQuoteIndex]?.frozen,
          })
          const newQuickQuoteHeaderList = [...quickQuoteHeaderListState]
          newQuickQuoteHeaderList.splice(quickQuoteIndex, 1)
          setQuickQuoteHeaderListState(newQuickQuoteHeaderList)
        }
      },
      {
        loading: commonT('loading'),
        success: quickQuoteT('quick_quote_has_been_deleted'),
        error: quickQuoteT('error_deleting_quick_quote'),
      },
    )
  }
  const userRole = useSession().data?.user?.role

  if (isFetching || !quickQuoteHeaderListState || !userRole)
    return <TableSkeleton rowsCount={6} />
  const columns = generateQuickQuoteColumns(
    quickQuoteT,
    commonT,
    redirectOnQuickQuoteFinalPage,
    freezeQuickQuote,
    deleteQuickQuote,
    userRole,
  )
  return (
    <>
      <DataTable
        columns={columns}
        commonT={commonT}
        data={quickQuoteHeaderListState}
        noResultMessage={quickQuoteT('no_made_quick_quotes_found')}
        filter={{
          columnToFilter: 'quickQuoteName',
          filterInputPlaceholder: quickQuoteT('filter_by_quick_quote_name'),
        }}
        fixedFirstColumn
      />
      <Toaster richColors />
    </>
  )
}
