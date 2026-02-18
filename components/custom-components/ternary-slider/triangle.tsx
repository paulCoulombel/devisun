import { cn } from '@/lib/utils'
import { useTranslations } from 'next-intl'

//The coordinates of the 3 vertices of the triangle (with a viewBox of 100x100) are :
// (50, 10)
// (6.7 85)
// (93.3 85)
interface TriangleProps {
  className?: string
}

function Triangle({ className }: TriangleProps) {
  const t = useTranslations('users.quick_quote')
  return (
    <div className="absolute inset-0">
      <svg
        className={cn(
          className,
          'aspect-square w-full',
          'border border-card-foreground bg-card',
        )}
        viewBox="0 0 100 100"
      >
        {/* This Path corresponds to the triangle itself */}
        <path d="M 50 10 L 6.7 85 L 93.3 85 Z" className="fill-foreground" />
        {/* This Path corresponds to the lines in the triangle */}
        <path
          d="M 50 10 L 50 60 L 6.7 85 M 50 60 L 93.3 85"
          className="fill-none stroke-card stroke-[.5px]"
        />
      </svg>
      <span className="absolute left-1/2 top-0 z-10 -translate-x-1/2 text-lg text-foreground sm:top-5 sm:text-2xl">
        {t('quality')}
      </span>
      <span className="absolute bottom-2 left-4 z-10 text-lg text-foreground sm:bottom-5 sm:text-2xl">
        {t('economical')}
      </span>
      <span className="absolute bottom-2 right-4 z-10 text-lg text-foreground sm:bottom-5 sm:text-2xl">
        {t('power')}
      </span>
    </div>
  )
}

export default Triangle
