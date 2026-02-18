import clsx from 'clsx'
import { useTranslations } from 'next-intl'
import Link from 'next/link'
import React, { ReactElement } from 'react'

export interface NavButtonProps {
  href: string
  isActive?: boolean
  /**
   * Simply pass in the Icon component of your choice without any extra attributes
   */
  icon?: React.ReactNode
  /**
   * Text should contain the whole key to access the translation in the json language dictionary
   */
  text: string
  isExpanded?: boolean
}
export function NavButton({
  href,
  isActive,
  icon,
  text,
  isExpanded,
}: NavButtonProps) {
  const t = useTranslations()
  return (
    <Link
      href={href}
      className={clsx(
        'flex w-full items-center gap-3 rounded-lg px-4 py-3 text-muted-foreground hover:text-primary',
        {
          'bg-muted text-primary': !!isActive,
          'justify-center !gap-0 !px-3': !isExpanded,
        },
      )}
    >
      {React.isValidElement(icon) &&
      icon.props &&
      typeof icon.props === 'object'
        ? React.cloneElement(icon as ReactElement<{ className?: string }>, {
            className: clsx(
              `${'className' in icon.props ? (icon.props.className as string) : ''}`,
              'h-8 w-8',
            ),
          })
        : icon}
      <span
        className={clsx(
          'overflow-hidden text-nowrap duration-300 ease-in-out [transition-property:width]',
          {
            ['w-0']: !isExpanded,
          },
        )}
      >
        {t(text)}
      </span>
    </Link>
  )
}
