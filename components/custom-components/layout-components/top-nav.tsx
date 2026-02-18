import clsx from 'clsx'
import React from 'react'
import { AvatarDropdown } from './avatar-dropdown'
import MobileNav, { MobileNavProps } from './mobile-nav'
import { NavButtonProps } from './nav-button'

interface TopNavProps {
  isSideBarExpanded: boolean
  mobileNavButtonProps: NavButtonProps[]
}
function TopNav({ isSideBarExpanded, mobileNavButtonProps }: TopNavProps) {
  return (
    <div
      className={clsx(
        'fixed top-0 z-30 h-14 w-full border-b-2 border-foreground/25 bg-card px-4',
        'flex items-center justify-between sm:justify-end',
        'duration-300 ease-in-out [transition-property:margin]',
        'no-print',
        {
          'sm:ml-20 sm:w-[calc(100vw-5rem)]': !isSideBarExpanded,
          'sm:ml-[250px] sm:w-[calc(100vw-250px)] lg:ml-[300px] lg:w-[calc(100vw-300px)]':
            isSideBarExpanded,
        },
      )}
    >
      <MobileNav navButtonsProps={mobileNavButtonProps} />
      <AvatarDropdown />
    </div>
  )
}

export default TopNav
