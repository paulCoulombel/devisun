import { fitWithinBoundaries } from '@/components/custom-components/GPS/drawing-kit/utils/fitWithinBoundaries'
import { fabric } from 'fabric'
import { useEffect, useRef } from 'react'
import { VIEWPORT_TRANSFORM_MAPPING } from '../constants'
import { CANVAS_VIRTUAL_SIZE } from '../drawing-kit/utils/constants'

interface UseResizeObserverProps {
  fabricCanvas: fabric.Canvas | null
  canvasContainerRef: React.RefObject<HTMLDivElement | null>
  canvasRef: React.RefObject<HTMLCanvasElement | null>
}

/**
 * This hook sets up a resize observer to update the fabric canvas size and position when the container size changes
 */
export const useResizeObserver = ({
  fabricCanvas,
  canvasContainerRef,
  canvasRef,
}: UseResizeObserverProps) => {
  const observerRef = useRef<ResizeObserver | null>(null)

  useEffect(() => {
    if (!fabricCanvas || !canvasContainerRef.current || !canvasRef.current) {
      return
    }
    const resizeObserver = new ResizeObserver(() => {
      // We update the html canvas' size to match the container's size
      const htmlCanvasContainerWidth = canvasContainerRef.current!.clientWidth
      const htmlCanvasContainerHeight = canvasContainerRef.current!.clientHeight
      // We apply a translation to the viewport transform to keep the image in the same position
      fabricCanvas.setDimensions({
        width: htmlCanvasContainerWidth,
        height: htmlCanvasContainerHeight,
      })

      // // We set the background image position to the top left corner
      // const backgroundImage = fabricCanvas.backgroundImage as fabric.Image
      // backgroundImage.set({
      //   left: 0,
      //   top: 0,
      //   originX: 'left',
      //   originY: 'top',
      // })
      // backgroundImage.setCoords()

      // We apply a translation to the viewport transform to keep the image in the same position
      const zoom = fabricCanvas.getZoom()
      const virtualCanvasWidth = CANVAS_VIRTUAL_SIZE * zoom
      const virtualCanvasHeight = CANVAS_VIRTUAL_SIZE * zoom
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

      // We render the canvas to apply the changes
      fabricCanvas.renderAll()
    })

    resizeObserver.observe(canvasContainerRef.current)
    observerRef.current = resizeObserver

    return () => {
      if (observerRef.current) {
        observerRef.current.disconnect()
      }
    }
  }, [fabricCanvas, canvasContainerRef, canvasRef])
}
