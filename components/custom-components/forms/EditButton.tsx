import { Button } from '@/components/ui/button'
import { Pencil, PencilOff } from 'lucide-react'
import React from 'react'

export type EditButtonProps = {
  isEditMode: boolean
  isEdited: boolean
  setSectionEditMode: (isActive: boolean) => void
}

/** Think to add "relative" as a className to the parent, since this button is absolutely positioned */
export function EditButton({
  isEditMode,
  isEdited,
  setSectionEditMode,
}: EditButtonProps) {
  return (
    <Button
      type="button"
      className="!m-0 p-2 sm:absolute sm:right-6 sm:top-5"
      onClick={(e: React.MouseEvent) => {
        e.stopPropagation()
        setSectionEditMode(!isEditMode || isEdited)
      }}
      variant={isEditMode ? 'outline' : 'default'}
    >
      {isEditMode ? <PencilOff /> : <Pencil />}
    </Button>
  )
}
