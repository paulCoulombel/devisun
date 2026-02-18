import React from 'react'
import { TriangleAlert } from 'lucide-react'
import clsx from 'clsx'

interface FormErrorProps {
  message?: string
  className?: string
}

export default function FormError({ message, className }: FormErrorProps) {
  if (!message) {
    return null
  }
  return (
    <div
      className={clsx(
        'text-md flex w-full items-center gap-x-4 rounded-sm bg-destructive/15 p-3 text-destructive',
        className,
      )}
    >
      <TriangleAlert className="h-8 w-8 flex-shrink-0" />
      <span>{message}</span>
    </div>
  )
}
