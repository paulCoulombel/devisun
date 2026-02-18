import React from 'react'
import { CheckCircleIcon } from 'lucide-react'
import clsx from 'clsx'

interface FormSuccessProps {
  message?: string
  className?: string
}

export default function FormSuccess({ message, className }: FormSuccessProps) {
  if (!message) return null
  return (
    <div
      className={clsx(
        'text-md flex w-full items-center gap-x-4 rounded-sm bg-emerald-500/15 p-3 text-emerald-500',
        className,
      )}
    >
      <CheckCircleIcon className="h-8 w-8 flex-shrink-0" />
      <span>{message}</span>
    </div>
  )
}
