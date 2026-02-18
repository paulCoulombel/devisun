import { EditingInformation } from '../SurfaceCanvasEditor'
import { useHandleClickDown } from './useHandleClickDown'
import { useHandleClickUp } from './useHandleClickUp'
import { useHandleDoubleClick } from './useHandleDoubleClick'
import { useHandleMove } from './useHandleMove'
import { useHandleWheelZoom } from './useHandleWheelZoom'

export type UseMapDrawingKitProps = {
  fabricCanvas: fabric.Canvas | null
  canvasRef: React.RefObject<HTMLCanvasElement | null>
  canvasContainerRef: React.RefObject<HTMLDivElement | null>
  editingInformation: React.MutableRefObject<EditingInformation>
}

/**
 * This hook returns all the functions to draw on the map, to be attached to the map by the calling component
 */
export const useMapDrawingKit = ({
  fabricCanvas,
  editingInformation,
  canvasRef,
  canvasContainerRef,
}: UseMapDrawingKitProps) => {
  const handleMove = useHandleMove({
    fabricCanvas,
    editingInformation,
    canvasRef,
  })
  const handleClickDown = useHandleClickDown({
    editingInformation,
    canvasRef,
  })
  const handleClickUp = useHandleClickUp({
    fabricCanvas,
    editingInformation,
  })
  const handleDoubleClick = useHandleDoubleClick({
    fabricCanvas,
    editingInformation,
  })
  const handleWheelZoom = useHandleWheelZoom({
    fabricCanvas,
    editingInformation,
    canvasRef,
    canvasContainerRef,
  })

  return {
    handleMove,
    handleClickDown,
    handleClickUp,
    handleDoubleClick,
    handleWheelZoom,
  }
}
