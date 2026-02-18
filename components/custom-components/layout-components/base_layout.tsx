'use client'
import React, { useState } from 'react'
import { NavButtonProps } from './nav-button'
import SideNav from './side-nav'
import { usePathname } from 'next/navigation'
import clsx from 'clsx'
import TopNav from './top-nav'

export type NavButtonOutsideProps = Omit<
  NavButtonProps,
  'isActive' | 'notShowingText'
>

export interface BaseLayoutProps {
  navButtonsOutsideProps: NavButtonOutsideProps[]
  children: React.ReactNode
  logoSectionHref: string
}

export default function BaseLayout({
  navButtonsOutsideProps,
  children,
  logoSectionHref,
}: BaseLayoutProps) {
  const [isSideBarExpanded, setIsSideBarExpanded] = useState(false)
  const pathname = usePathname()
  const sideNavButtonsProps = navButtonsOutsideProps.map(
    (navButtonOutsideProps) => ({
      ...navButtonOutsideProps,
      isActive: pathname.startsWith(navButtonOutsideProps.href),
      isExpanded: isSideBarExpanded,
    }),
  )
  const mobileNavButtonProps = navButtonsOutsideProps.map(
    (navButtonOutsideProps) => ({
      ...navButtonOutsideProps,
      isActive: pathname.startsWith(navButtonOutsideProps.href),
      isExpanded: true,
    }),
  )
  const expandedToggleHandler = (value: boolean) => {
    setIsSideBarExpanded(value)
  }
  return (
    <>
      <SideNav
        navButtonsProps={sideNavButtonsProps}
        isExpanded={isSideBarExpanded}
        expandedToggleHandler={expandedToggleHandler}
        logoSectionHref={logoSectionHref}
      />
      <TopNav
        isSideBarExpanded={isSideBarExpanded}
        mobileNavButtonProps={mobileNavButtonProps}
      />
      <main
        className={clsx(
          'relative mt-14 min-h-[calc(100vh-3.5rem)] p-6',
          '[transition: margin] duration-300 ease-in-out',
          'print:ml-0 print:mt-0',
          {
            'sm:ml-20': !isSideBarExpanded,
            'sm:ml-[250px] lg:ml-[300px]': isSideBarExpanded,
          },
        )}
      >
        {children}
      </main>
    </>
  )
}
