'use client'
import { Button } from '@/components/ui/button'
import { hasCookie, setCookie } from 'cookies-next'
import { useTranslations } from 'next-intl'
import Link from 'next/link'
import { useEffect, useState } from 'react'

export default function CookieBanner() {
  const [showBanner, setShowBanner] = useState(false)
  const cookiesT = useTranslations('cookies')
  useEffect(() => {
    setShowBanner(!hasCookie('localConsent'))
  }, [])

  const acceptCookies = () => {
    setShowBanner(false)
    setCookie('localConsent', 'true', { maxAge: 60 * 60 * 24 * 30 * 6 }) // The cookie consent lasts 6 months
  }

  if (!showBanner) {
    return null
  }

  return (
    <div className="fixed bottom-0 left-0 z-[100] flex w-full grid-cols-[1fr_4rem] grid-rows-2 flex-col bg-white px-4 py-8 text-black md:grid">
      <span className="col-start-1 col-end-2 row-start-1 row-end-2 w-full text-center">
        {cookiesT('message')}
      </span>
      <Link
        href={'/policyPages/privacyPolicy'}
        className="col-start-1 col-end-2 row-start-2 row-end-3 w-full text-center text-primary underline"
      >
        {cookiesT('privacy_policy')}
      </Link>
      <div className="col-start-2 col-end-3 row-span-2 row-start-1 row-end-3 flex h-full w-full items-center justify-center">
        <Button
          type="button"
          variant="default"
          onClick={() => {
            acceptCookies()
          }}
          className="mt-2 md:mt-0"
        >
          {cookiesT('ok')}
        </Button>
      </div>
    </div>
  )
}
