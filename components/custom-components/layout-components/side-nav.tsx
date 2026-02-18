'use client'
import { Button } from '@/components/ui/button'
import clsx from 'clsx'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import Link from 'next/link'
import { DevisunLogo } from '../icons/devisun-logo'
import { NavButton, NavButtonProps } from './nav-button'

export interface SideNavProps {
  navButtonsProps: NavButtonProps[]
  logoSectionHref: string
  isExpanded: boolean
  expandedToggleHandler: (arg: boolean) => void
}

export default function SideNav({
  navButtonsProps,
  isExpanded,
  expandedToggleHandler,
  logoSectionHref,
}: SideNavProps) {
  return (
    <div
      className={clsx(
        'no-print',
        'hidden sm:flex',
        'fixed left-0 top-0 z-20 h-screen border-r-2 border-foreground/25 bg-muted/40 px-2',
        'flex flex-col gap-3',
        'duration-300 ease-in-out [transition-property:width]',
        {
          ['w-20']: !isExpanded,
          'w-[250px] lg:w-[300px] lg:px-4': isExpanded,
        },
      )}
    >
      <div className="flex items-center">
        <div
          className={clsx(
            'flex h-20 items-center overflow-hidden',
            'duration-500 ease-in-out [transition-property:width]',
            {
              ['w-full']: isExpanded,
              ['w-0']: !isExpanded,
            },
          )}
        >
          <Link
            className="flex flex-row items-center gap-2"
            href={logoSectionHref}
          >
            <DevisunLogo className="h-16 w-16 fill-current" />
            <span className="text-2xl font-semibold">Devisun</span>
          </Link>
        </div>
        <Button
          variant={'ghost'}
          className="h-16 w-16"
          onClick={() => expandedToggleHandler(!isExpanded)}
        >
          {isExpanded && <ChevronLeft className="h-16 w-16" />}
          {!isExpanded && <ChevronRight className="h-16 w-16" />}
        </Button>
      </div>
      <div className="flex flex-col items-start gap-1 text-lg font-medium">
        {navButtonsProps.map((navButtonProps, index) => (
          <NavButton key={index} {...navButtonProps} />
        ))}
      </div>
    </div>
  )
}
