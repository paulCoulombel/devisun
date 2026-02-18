import { cn } from '@/lib/utils'
import clsx from 'clsx'
import { useState } from 'react'
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from './ui/collapsible'

export interface CollapsibleCardBaseProps {
  cardTitle: string
  children: React.ReactNode
  className?: string
  openedByDefault?: boolean
  icon?: React.ReactNode
  key?: string | number
}

export type CollapsibleCardProps =
  | (CollapsibleCardBaseProps & {
      isEditable: true
      editableButton: React.ReactNode
      isEditMode: boolean
    })
  | (CollapsibleCardBaseProps & {
      isEditable: false
    })

export default function CollapsibleCard({
  children,
  cardTitle,
  className,
  openedByDefault,
  icon,
  ...props
}: CollapsibleCardProps) {
  const [isOpen, setIsOpen] = useState(!!openedByDefault)
  return (
    <Collapsible
      open={isOpen || (props.isEditable ? props.isEditMode : false)} // Ensure the card is open if in edit mode
      onOpenChange={setIsOpen}
      className={cn(
        'w-full space-y-4 overflow-hidden rounded-lg border',
        className,
      )}
      key={props.key ? props.key : undefined}
    >
      <CollapsibleTrigger asChild>
        <div
          className={clsx(
            'relative flex h-20 w-full select-none flex-row items-center justify-center gap-2 bg-card p-4 text-2xl font-bold hover:cursor-pointer lg:text-3xl',
            {
              'border-b-2': !isOpen,
            },
          )}
        >
          <span className="flex items-center gap-2">
            {icon}
            {cardTitle}
            {props.isEditable && props.editableButton}
          </span>
        </div>
      </CollapsibleTrigger>
      <CollapsibleContent>{children}</CollapsibleContent>
    </Collapsible>
  )
}
