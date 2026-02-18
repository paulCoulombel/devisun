// cspell: word aceternity
import { GlowingEffect } from '@/components/aceternity/GlowingEffect'
import { cn } from '@/lib/utils'
import React from 'react'

export default function GlowingBorderCard({
  className,
  title,
  icon,
  description,
}: {
  className?: string
  title: string
  icon?: React.ReactNode
  description: string
}) {
  return (
    <div
      className={cn(
        'relative h-full rounded-2xl border p-2 md:rounded-3xl md:p-3',
        className,
      )}
    >
      <GlowingEffect
        spread={40}
        glow={true}
        disabled={false}
        proximity={64}
        inactiveZone={0.01}
        variant="primary"
      />
      <div className="border-0.75 relative flex h-full flex-col justify-between gap-6 overflow-hidden rounded-xl p-6 dark:shadow-[0px_0px_27px_0px_#2D2D2D] md:p-6">
        <div className="flex items-center gap-2">
          {icon &&
            React.cloneElement(icon as React.ReactElement<any>, {
              className: 'h-8 w-8',
            })}
          <h2 className="text-lg font-semibold">{title}</h2>
        </div>
        <p>{description}</p>
      </div>
    </div>
  )
}
