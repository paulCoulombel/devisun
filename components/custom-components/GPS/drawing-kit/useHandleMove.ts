import { fitWithinBoundaries } from '@/components/custom-components/GPS/drawing-kit/utils/fitWithinBoundaries'
import { MutableRefObject, RefObject } from 'react'
import { EditingInformation } from '../SurfaceCanvasEditor'
import { VIEWPORT_TRANSFORM_MAPPING } from '../constants'
import { CANVAS_VIRTUAL_SIZE } from './utils/constants'
import { isTouchEvent } from './utils/isTouchEvent'

export type UseHandleMoveProps = {
  fabricCanvas: fabric.Canvas | null
  editingInformation: MutableRefObject<EditingInformation>
  canvasRef: RefObject<HTMLCanvasElement | null>
}

/**
 * Returns a handler function for mouse or touch move events on a Fabric.js canvas.
 *
 * This handler updates the canvas viewport transform to allow panning (dragging) the canvas,
 * while ensuring the viewport stays within the visible boundaries of the container.
 * It works for both mouse and touch events, and updates the last pointer position in the editing information ref.
 *
 * @param fabricCanvasRef - The Fabric.js canvas instance to manipulate.
 * @param editingInformation - Ref object containing drag state and last pointer position.
 * @param canvasRef - Ref to the HTML canvas element (used to get container size).
 * @returns A callback to be used as a Fabric.js event handler for 'mouse:move' or 'touch:move'.
 */
export const useHandleMove = ({
  fabricCanvas,
  editingInformation,
  canvasRef,
}: UseHandleMoveProps) => {
  const handleMove = (
    fabricEvent: fabric.IEvent<MouseEvent> | fabric.IEvent<TouchEvent>,
  ) => {
    // Early return if canvas is not ready, or if ref is missing
    if (!fabricCanvas || !canvasRef.current) return

    let delta = { x: 0, y: 0 }
    let clientX = 0
    let clientY = 0

    // Get pointer position depending on event type
    if (isTouchEvent(fabricEvent)) {
      clientX = fabricEvent.e.touches[0].clientX
      clientY = fabricEvent.e.touches[0].clientY
    } else {
      clientX = fabricEvent.e.clientX
      clientY = fabricEvent.e.clientY
    }

    // Compute pointer movement since last position
    delta = {
      x: clientX - editingInformation.current.lastPointerPosition.x,
      y: clientY - editingInformation.current.lastPointerPosition.y,
    }
    editingInformation.current.lastPointerPosition = { x: clientX, y: clientY }

    if (!editingInformation.current.isDragging) {
      return
    }
    // If pointer is not at origin, apply movement to the viewport
    if (
      editingInformation.current.lastPointerPosition.x !== 0 &&
      editingInformation.current.lastPointerPosition.y !== 0
    ) {
      const zoom = fabricCanvas.getZoom()
      // Get the width/height of the canvas container (visible area)
      const divWidth = (canvasRef.current.parentNode as HTMLElement).clientWidth
      const divHeight = (canvasRef.current.parentNode as HTMLElement)
        .clientHeight
      // Compute the virtual canvas size (actual drawable area)
      const canvasWidth = CANVAS_VIRTUAL_SIZE * zoom
      const canvasHeight = CANVAS_VIRTUAL_SIZE * zoom
      // Compute translation boundaries to prevent panning out of view
      const xMin = Math.min(0, divWidth - canvasWidth)
      const xMax = 0
      const yMin = Math.min(0, divHeight - canvasHeight)
      const yMax = 0
      // Apply movement, clamped within allowed boundaries
      const viewportTransform = fabricCanvas.viewportTransform
      if (!viewportTransform) return
      viewportTransform[VIEWPORT_TRANSFORM_MAPPING.translateX] =
        fitWithinBoundaries(
          viewportTransform[VIEWPORT_TRANSFORM_MAPPING.translateX] + delta.x,
          xMin,
          xMax,
        )
      viewportTransform[VIEWPORT_TRANSFORM_MAPPING.translateY] =
        fitWithinBoundaries(
          viewportTransform[VIEWPORT_TRANSFORM_MAPPING.translateY] + delta.y,
          yMin,
          yMax,
        )
      fabricCanvas.setViewportTransform(viewportTransform)
    }
    fabricCanvas.renderAll()
    // Prevent event propagation to avoid side effects
    fabricEvent.e.stopPropagation()
  }
  return handleMove
}
