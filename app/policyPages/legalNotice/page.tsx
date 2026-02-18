'use client'
import { useTheme } from 'next-themes'
import { useEffect } from 'react'
import LegalNotice from './legalNotice.mdx'

export default function Page() {
  const { setTheme } = useTheme()

  useEffect(() => {
    setTheme('light')
  }, [setTheme])

  return (
    <main className="m-auto max-w-[min(95%,48rem)]">
      <LegalNotice />
    </main>
  )
}
