import { fabric } from 'fabric'
import { MutableRefObject, RefObject } from 'react'
import { VIEWPORT_TRANSFORM_MAPPING } from '../constants'
import { EditingInformation } from '../SurfaceCanvasEditor'
import { CANVAS_VIRTUAL_SIZE } from './utils/constants'
import { fitWithinBoundaries } from './utils/fitWithinBoundaries'

type UseHandleWheelZoomProps = {
  fabricCanvas: fabric.Canvas | null
  editingInformation: MutableRefObject<EditingInformation>
  canvasRef: RefObject<HTMLCanvasElement | null>
  canvasContainerRef: RefObject<HTMLDivElement | null>
}
export const useHandleWheelZoom = ({
  fabricCanvas,
  editingInformation,
  canvasRef,
  canvasContainerRef,
}: UseHandleWheelZoomProps) => {
  const handleZoom = (event: fabric.IEvent<WheelEvent>) => {
    if (!fabricCanvas || !event.e.ctrlKey || !canvasContainerRef.current) return
    const simplePointerInCanvas = fabricCanvas.getPointer(event.e)
    const pointerInCanvas = new fabric.Point(
      simplePointerInCanvas.x,
      simplePointerInCanvas.y,
    )
    const htmlCanvasContainerWidth = canvasContainerRef.current!.clientWidth
    const htmlCanvasContainerHeight = canvasContainerRef.current!.clientHeight

    const newZoom = fitWithinBoundaries(
      fabricCanvas.getZoom() * Math.pow(0.999, event.e.deltaY),
      Math.max(
        htmlCanvasContainerWidth / CANVAS_VIRTUAL_SIZE,
        htmlCanvasContainerHeight / CANVAS_VIRTUAL_SIZE,
      ),
      3,
    )

    const virtualCanvasWidth = CANVAS_VIRTUAL_SIZE * newZoom
    const virtualCanvasHeight = CANVAS_VIRTUAL_SIZE * newZoom
    fabricCanvas.zoomToPoint(
      new fabric.Point(pointerInCanvas.x, pointerInCanvas.y),
      newZoom,
    )
    const viewportTransform = fabricCanvas.viewportTransform!
    viewportTransform[VIEWPORT_TRANSFORM_MAPPING.translateX] =
      fitWithinBoundaries(
        viewportTransform[VIEWPORT_TRANSFORM_MAPPING.translateX],
        Math.min(0, htmlCanvasContainerWidth - virtualCanvasWidth),
        0,
      )
    viewportTransform[VIEWPORT_TRANSFORM_MAPPING.translateY] =
      fitWithinBoundaries(
        viewportTransform[VIEWPORT_TRANSFORM_MAPPING.translateY],
        Math.min(0, htmlCanvasContainerHeight - virtualCanvasHeight),
        0,
      )
    fabricCanvas.setViewportTransform(viewportTransform)

    event.e.preventDefault()
    event.e.stopPropagation()
  }
  return handleZoom
}
