'use client'
import { useTheme } from 'next-themes'
import { useSearchParams } from 'next/navigation'
import { useEffect } from 'react'
import GuestCreatedPage from '../../GuestCreatedPage'

export default function Page() {
  const searchParams = useSearchParams()
  const organizationName = searchParams.get('organizationName') || 'Devisun'
  const guestFirstName = searchParams.get('firstName') || ''
  const { setTheme } = useTheme()
  useEffect(() => {
    setTheme('light')
  }, [setTheme])
  return (
    <GuestCreatedPage
      organizationName={organizationName}
      guestFirstName={guestFirstName}
      isLinkyUsagePoint={false}
    />
  )
}
