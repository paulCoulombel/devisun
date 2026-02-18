'use client'
import BasicErrorPage from '@/components/custom-components/special-pages/basic-error-page'
import SpinnerPage from '@/components/custom-components/special-pages/spinner-page'
import { trpc } from '@/server/client'
import { useTheme } from 'next-themes'
import { useSearchParams } from 'next/navigation'
import { useEffect } from 'react'
import CustomerJourney from './CustomerJourney.mdx'

export default function Page() {
  const searchParams = useSearchParams()
  const invitationId = searchParams.get('invitationId')

  const {
    data: organizationInfo,
    isLoading,
    isError,
  } = trpc.enedis.getInfosFromValidInvitation.useQuery({ invitationId })

  const { setTheme } = useTheme()

  useEffect(() => {
    setTheme('light')
  }, [setTheme])

  return (
    <main className="m-auto max-w-[min(95%,48rem)]">
      {isLoading ? (
        <SpinnerPage />
      ) : isError || !organizationInfo ? (
        <BasicErrorPage title="Error" content="Invalid Invitation Link" />
      ) : (
        <CustomerJourney
          components={{
            OrganizationName: () => (
              <span className="text-primary">
                {organizationInfo.organizationName}
              </span>
            ),
          }}
        />
      )}
    </main>
  )
}
