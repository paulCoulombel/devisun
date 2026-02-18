import React, {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
} from 'react'
import { useMapDrawingKit } from './drawing-kit/useMapDrawingKit'
import { useFabricCanvas } from './hooks/useFabricCanvas'
import { useResizeObserver } from './hooks/useResizeObserver'
import { GeoTiff } from '@/API/google/geoTiff'

/** The x and y coordinates of the points are expressed in the virtual canvas coordinates system. */
export type Point = { x: number; y: number }
/** An obstacle is represented by up to 4 points, the array is filled as the user clicks on the corners.*/
type Obstacle = { points: { x: number; y: number }[] }
type Surface = {
  /** This array contains the points of the surface itself, it can contain up to four points. */
  points: Point[]
  /** A surface can contain N obstacles, each consisting of up to four points. */
  obstacles: Obstacle[]
}
export type EditingInformation = {
  isDragging: boolean
  lastPointerPosition: { x: number; y: number }
  lastClickPosition: { x: number; y: number }
  lastClickDate: Date
  surface: Surface
}

interface SurfaceCanvasEditorProps {
  image: GeoTiff
}

export type SurfaceCanvasEditorRef = {
  getSurface: () => Surface
}

export const SurfaceCanvasEditor = forwardRef<
  SurfaceCanvasEditorRef,
  SurfaceCanvasEditorProps
>(({ image }: SurfaceCanvasEditorProps, ref: React.Ref<any>) => {
  // The pixel data of the image we're going to draw on

  const { canvasContainerRef, canvasRef, fabricCanvas } = useFabricCanvas(image)
  const editingInformation = useRef<EditingInformation>({
    isDragging: false,
    lastPointerPosition: { x: 0, y: 0 },
    lastClickPosition: { x: 0, y: 0 },
    lastClickDate: new Date(),
    surface: { points: [], obstacles: [] },
  })

  useImperativeHandle(ref, () => ({
    getSurface: () => editingInformation.current.surface,
  }))

  useResizeObserver({
    fabricCanvas,
    canvasContainerRef,
    canvasRef,
  })
  const {
    handleMove,
    handleClickDown,
    handleClickUp,
    handleDoubleClick,
    handleWheelZoom,
  } = useMapDrawingKit({
    fabricCanvas,
    editingInformation,
    canvasRef,
    canvasContainerRef,
  })

  useEffect(() => {
    if (!fabricCanvas) return

    fabricCanvas.on('mouse:move', handleMove)
    fabricCanvas.on('mouse:down', handleClickDown)
    fabricCanvas.on('mouse:up', handleClickUp)
    fabricCanvas.on('mouse:dblclick', handleDoubleClick)
    fabricCanvas.on('mouse:wheel', handleWheelZoom)

    return () => {
      // Clean up the event listeners
      fabricCanvas!.off(
        'mouse:move',
        handleMove as (event: fabric.IEvent<any>) => void,
      )
      fabricCanvas!.off(
        'mouse:down',
        handleClickDown as (event: fabric.IEvent<any>) => void,
      )
      fabricCanvas!.off(
        'mouse:up',
        handleClickUp as (event: fabric.IEvent<any>) => void,
      )
      fabricCanvas!.off(
        'mouse:dblclick',
        handleDoubleClick as (event: fabric.IEvent<any>) => void,
      )
      fabricCanvas!.off(
        'mouse:wheel',
        handleWheelZoom as (event: fabric.IEvent<any>) => void,
      )
    }
  }, [fabricCanvas])

  return (
    <div
      // Prevents the closing of the containing drawer when dragging the canvas
      data-vaul-no-drag
      className="aspect-square w-full max-w-[400px] rounded-sm border-4 border-primary"
      ref={canvasContainerRef}
    >
      <canvas ref={canvasRef} />
    </div>
  )
})
