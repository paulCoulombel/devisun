import clsx from 'clsx'
import { Check, X } from 'lucide-react'

interface CrossOrCheckProps {
  isCheck: boolean
  className?: string
}

export function CrossOrCheck({ isCheck, className }: CrossOrCheckProps) {
  return isCheck ? (
    <Check className={clsx('h-4 w-4 text-green-400', className)} />
  ) : (
    <X className={clsx('h-4 w-4 text-red-400', className)} />
  )
}
