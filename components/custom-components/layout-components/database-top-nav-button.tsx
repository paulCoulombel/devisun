'use client'

import { Button } from '@/components/ui/button'
import clsx from 'clsx'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

export function DatabaseTopNavButton({
  text,
  href,
}: {
  text: string
  href: string
}) {
  const pathname = usePathname()
  const isActive = pathname.startsWith(href)
  return (
    <Button
      variant={'ghost'}
      size={'sm'}
      asChild
      className={clsx(
        {
          'bg-accent': isActive,
        },
        'w-full',
      )}
    >
      <Link href={href}>{text}</Link>
    </Button>
  )
}
