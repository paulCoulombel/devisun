import clsx from 'clsx'
import { TriangleAlert } from 'lucide-react'

interface FormWarningProps {
  message?: string
  className?: string
}

export default function FormWarning({ message, className }: FormWarningProps) {
  if (!message) {
    return null
  }
  return (
    <div
      className={clsx(
        'text-md flex w-full items-center gap-x-2 rounded-sm bg-amber-300/15 p-3 text-amber-500',
        className,
      )}
    >
      <TriangleAlert className="h-6 w-6" />
      <span>{message}</span>
    </div>
  )
}
