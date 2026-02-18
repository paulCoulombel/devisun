import { MutableRefObject, RefObject } from 'react'
import { EditingInformation } from '../SurfaceCanvasEditor'
import { isTouchEvent } from './utils/isTouchEvent'

export type UseHandleClickDownProps = {
  editingInformation: MutableRefObject<EditingInformation>
  canvasRef: RefObject<HTMLCanvasElement | null>
}

/**
 * Returns a handler function that updates :
 * - the last click position
 * - the last click date
 * - the dragging state
 * on mouse/touch down events.
 */
export const useHandleClickDown = ({
  editingInformation,
  canvasRef,
}: UseHandleClickDownProps) => {
  const handleClickDown = (
    event: fabric.IEvent<MouseEvent> | fabric.IEvent<TouchEvent>,
  ) => {
    if (!canvasRef.current) return

    if (isTouchEvent(event)) {
      const touch = event.e.touches[0]
      editingInformation.current.lastClickPosition = {
        x: touch.clientX,
        y: touch.clientY,
      }
      editingInformation.current.lastPointerPosition = {
        x: touch.clientX,
        y: touch.clientY,
      }
    } else {
      const mouse = event.e
      editingInformation.current.lastClickPosition = {
        x: mouse.clientX,
        y: mouse.clientY,
      }
      editingInformation.current.lastPointerPosition = {
        x: mouse.clientX,
        y: mouse.clientY,
      }
    }
    editingInformation.current.isDragging = true
  }
  return handleClickDown
}
