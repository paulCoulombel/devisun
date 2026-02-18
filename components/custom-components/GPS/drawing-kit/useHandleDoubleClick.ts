import { fabric } from 'fabric'
import { MutableRefObject } from 'react'
import { EditingInformation } from '../SurfaceCanvasEditor'
import {
  OBSTACLE_POLYGON_FILL,
  OBSTACLE_POLYGON_STROKE,
  SURFACE_POLYGON_FILL,
  SURFACE_POLYGON_STROKE,
} from './utils/constants'
import { isOnCircle } from './utils/isOnCircle'

export type UseHandleDoubleClickProps = {
  fabricCanvas: fabric.Canvas | null
  editingInformation: MutableRefObject<EditingInformation>
}

/**
 * Returns a handler for the double click event, it can be called by the fabric event listener on mouse:dblclick or by the handleClickDown function.
 * It is responsible for deleting the thing that is clicked on. In order:
 * - if the click is on a circle, remove it and return.
 * - if the click is on an obstacle polygon, remove it and return.
 * - if the click is on a surface polygon, remove it and return.
 */
export const useHandleDoubleClick = ({
  fabricCanvas,
  editingInformation,
}: UseHandleDoubleClickProps) => {
  const handleDoubleClick = (
    event: fabric.IEvent<MouseEvent> | fabric.IEvent<TouchEvent>,
  ) => {
    if (!fabricCanvas) return
    // 1st case : we check if the click is on a circle
    const simplePointerInCanvas = fabricCanvas.getPointer(event.e)
    const pointerInCanvas = new fabric.Point(
      simplePointerInCanvas.x,
      simplePointerInCanvas.y,
    )
    const hasRemovedPoint = handleDoubleClickOnPoint(
      fabricCanvas,
      editingInformation,
      pointerInCanvas,
    )
    if (hasRemovedPoint) {
      return
    }

    const hasRemovedObstacle = handleDoubleClickOnObstacle(
      fabricCanvas,
      editingInformation,
      event,
    )
    if (hasRemovedObstacle) {
      return
    }

    const hasRemovedSurface = handleDoubleClickOnSurface(
      fabricCanvas,
      editingInformation,
      event,
    )
    if (hasRemovedSurface) {
      return
    }
    // 2nd case : we check if the click is on the surface polygon
  }
  return handleDoubleClick
}

const handleDoubleClickOnPoint = (
  fabricCanvas: fabric.Canvas,
  editingInformation: MutableRefObject<EditingInformation>,
  pointerInCanvas: fabric.Point,
): boolean => {
  const surface = editingInformation.current.surface
  const visibleSurfacePoints = surface.points.length == 4 ? [] : surface.points
  const visibleObstaclePoints =
    // If there are obstacles, we check if the last obstacle is complete, if not, its points are visible.
    surface.obstacles.length > 0
      ? surface.obstacles[surface.obstacles.length - 1].points.length == 4
        ? []
        : surface.obstacles[surface.obstacles.length - 1].points
      : []
  if (visibleSurfacePoints.length == 0 && visibleObstaclePoints.length == 0) {
    // Early return if there are no points visible on the canvas
    return false
  }
  for (const circle of fabricCanvas.getObjects('circle') as fabric.Circle[]) {
    if (isOnCircle(pointerInCanvas, circle)) {
      // If the surface is complete, there are no visible points
      for (const visibleSurfacePoint of visibleSurfacePoints) {
        if (isOnCircle(visibleSurfacePoint, circle)) {
          // We remove the point on the data side.
          editingInformation.current.surface.points = surface.points.filter(
            (point) =>
              point.x != visibleSurfacePoint.x ||
              point.y != visibleSurfacePoint.y,
          )
        }
      }
      for (const visibleObstaclePoint of visibleObstaclePoints) {
        if (isOnCircle(visibleObstaclePoint, circle)) {
          // We remove the point on the data side.
          editingInformation.current.surface.obstacles[
            editingInformation.current.surface.obstacles.length - 1
          ].points = editingInformation.current.surface.obstacles[
            editingInformation.current.surface.obstacles.length - 1
          ].points.filter(
            (point) =>
              point.x != visibleObstaclePoint.x ||
              point.y != visibleObstaclePoint.y,
          )
        }
      }
      // We remove the point on the canvas side.
      fabricCanvas.remove(circle)
      return true
    }
  }
  return false
}

const handleDoubleClickOnSurface = (
  fabricCanvas: fabric.Canvas,
  editingInformation: MutableRefObject<EditingInformation>,
  event: fabric.IEvent<MouseEvent> | fabric.IEvent<TouchEvent>,
): boolean => {
  const surfacePolygon = fabricCanvas
    .getObjects('polygon')
    .find(
      (polygon) =>
        polygon.fill == SURFACE_POLYGON_FILL &&
        polygon.stroke == SURFACE_POLYGON_STROKE,
    )
  const target = fabricCanvas.findTarget(event.e, false)
  if (surfacePolygon === target) {
    // We remove all polygons (surfaces and obstacles) on the canvas side.
    for (const polygon of fabricCanvas.getObjects('polygon')) {
      fabricCanvas.remove(polygon)
    }
    // We remove all circles on the canvas side.
    for (const circle of fabricCanvas.getObjects('circle')) {
      fabricCanvas.remove(circle)
    }
    // We remove the surface polygon on the data side.
    editingInformation.current.surface.points = []
    // We remove the obstacles on the data side.
    editingInformation.current.surface.obstacles = []
    return true
  }
  return false
}

const handleDoubleClickOnObstacle = (
  fabricCanvas: fabric.Canvas,
  editingInformation: MutableRefObject<EditingInformation>,
  event: fabric.IEvent<MouseEvent> | fabric.IEvent<TouchEvent>,
) => {
  const clickedObstaclePolygon = fabricCanvas
    .getObjects('polygon')
    .filter(
      (polygon) =>
        polygon.fill == OBSTACLE_POLYGON_FILL &&
        polygon.stroke == OBSTACLE_POLYGON_STROKE,
    )
    .find((polygon) => {
      const target = fabricCanvas.findTarget(event.e, false)
      return polygon === target
    }) as fabric.Polygon | undefined
  if (!clickedObstaclePolygon) {
    return false
  }
  // We remove the obstacle polygon on the data side.
  editingInformation.current.surface.obstacles =
    editingInformation.current.surface.obstacles.filter(
      (obstacle) =>
        !obstacle.points.every((point, index) => {
          const polygonPoint = clickedObstaclePolygon.points![index]
          return point.x === polygonPoint.x && point.y === polygonPoint.y
        }),
    )
  fabricCanvas.remove(clickedObstaclePolygon)
  return true
}
