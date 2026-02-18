import { differenceInMilliseconds } from 'date-fns'
import { fabric } from 'fabric'
import { MutableRefObject } from 'react'
import { EditingInformation } from '../SurfaceCanvasEditor'
import { useHandleDoubleClick } from './useHandleDoubleClick'
import {
  OBSTACLE_POINT_COLOR,
  OBSTACLE_POINT_RADIUS,
  OBSTACLE_POLYGON_FILL,
  OBSTACLE_POLYGON_STROKE,
  SURFACE_POINT_COLOR,
  SURFACE_POINT_RADIUS,
  SURFACE_POLYGON_FILL,
  SURFACE_POLYGON_STROKE,
} from './utils/constants'
import { isOnCircle } from './utils/isOnCircle'
import { isTouchEvent } from './utils/isTouchEvent'

export type UseHandleClickUpProps = {
  fabricCanvas: fabric.Canvas | null
  editingInformation: MutableRefObject<EditingInformation>
}

/**
 * Returns a handler for mouse/touch up events, it :
 * - verifies if the click is a double click on mobile (not natively supported), if so, it calls the double click handler.
 * - does nothing if the click is a click on a fabric circle
 * - does nothing if the click was released far from where it was pressed (end of drag)
 * - two scenarios are then possible :
 *   + the surface is not complete yet, we add a point to the surface.
 *   + the surface is complete (4 points) : we create an obstacle point only if the click is inside the surface.
 */
export const useHandleClickUp = ({
  fabricCanvas,
  editingInformation,
}: UseHandleClickUpProps) => {
  /**
   * This timeout is used to delay the processing of the single click to allow for double-click detection.
   * It is cleared if a double click is detected within 300ms.
   */
  let clickTimeout: NodeJS.Timeout | null = null
  const handleDoubleClick = useHandleDoubleClick({
    fabricCanvas,
    editingInformation,
  })
  const handleClickUp = (
    event: fabric.IEvent<MouseEvent> | fabric.IEvent<TouchEvent>,
  ) => {
    if (!fabricCanvas) return

    if (isTouchEvent(event)) {
      const touch = event.e.changedTouches[0]
      editingInformation.current.lastPointerPosition = {
        x: touch.clientX,
        y: touch.clientY,
      }
    } else {
      const mouse = event.e
      editingInformation.current.lastPointerPosition = {
        x: mouse.clientX,
        y: mouse.clientY,
      }
    }
    // In all scenarios, we reset the dragging flag
    editingInformation.current.isDragging = false

    if (
      differenceInMilliseconds(
        new Date(),
        editingInformation.current.lastClickDate,
      ) < 300
    ) {
      if (clickTimeout) {
        clearTimeout(clickTimeout) // Cancel the single click handler
        clickTimeout = null
      }
      if (isTouchEvent(event)) {
        // The double click event does not exist on mobile, so we must call it manually
        handleDoubleClick(event as fabric.IEvent<TouchEvent>)
      }
      return
    }

    editingInformation.current.lastClickDate = new Date()

    const movementSinceClickDown = Math.sqrt(
      Math.pow(
        editingInformation.current.lastClickPosition.x -
          editingInformation.current.lastPointerPosition.x,
        2,
      ) +
        Math.pow(
          editingInformation.current.lastClickPosition.y -
            editingInformation.current.lastPointerPosition.y,
          2,
        ),
    )
    // 10 is a standard threshold for a click (important on mobile), a movement above is considered a drag
    if (movementSinceClickDown > 10) {
      return
    }
    // Delay the processing of the single click to allow for double-click detection
    clickTimeout = setTimeout(() => {
      // If the click is released far from where it was pressed, do nothing

      const simplePointerInCanvas = fabricCanvas.getPointer(event.e)
      const pointerInCanvas = new fabric.Point(
        simplePointerInCanvas.x,
        simplePointerInCanvas.y,
      )
      // If the click is on a circle, do nothing
      for (const circle of fabricCanvas.getObjects(
        'circle',
      ) as fabric.Circle[]) {
        if (isOnCircle(pointerInCanvas, circle)) {
          return
        }
      }

      // first scenario : the surface is not complete yet, we add a point to the surface.
      if (editingInformation.current.surface.points.length < 4) {
        editingInformation.current.surface.points.push(simplePointerInCanvas)
        if (editingInformation.current.surface.points.length === 4) {
          // If the point that we just added is the 4th point, we close the surface by drawing a polygon
          // We also remove the points from the surface
          fabricCanvas.add(
            new fabric.Polygon(editingInformation.current.surface.points, {
              fill: SURFACE_POLYGON_FILL,
              stroke: SURFACE_POLYGON_STROKE,
              strokeWidth: 3,
              selectable: false,
              hoverCursor: 'default',
            }),
          )
          for (const surfaceCircle of fabricCanvas
            .getObjects('circle')
            .filter((circle) => {
              return editingInformation.current.surface.points.some(
                (point) => point.x === circle.left && point.y === circle.top,
              )
            }) as fabric.Circle[]) {
            fabricCanvas.remove(surfaceCircle)
          }
        } else {
          fabricCanvas.add(
            new fabric.Circle({
              radius: SURFACE_POINT_RADIUS,
              fill: SURFACE_POINT_COLOR,
              left: simplePointerInCanvas.x,
              top: simplePointerInCanvas.y,
              originX: 'center',
              originY: 'center',
              selectable: false,
            }),
          )
        }
        // In both cases, we force the canvas to render
        fabricCanvas.renderAll()
        return
      }

      // 2nd scenario : the surface is complete (4 points) : we create an obstacle point only if the click is inside the surface.
      const surfacePolygon = fabricCanvas
        .getObjects('polygon')
        .find(
          (polygon) =>
            polygon.fill == SURFACE_POLYGON_FILL &&
            polygon.stroke == SURFACE_POLYGON_STROKE,
        )

      const target = fabricCanvas.findTarget(event.e, false)
      if (surfacePolygon !== target) {
        return
      }

      if (editingInformation.current.surface.obstacles.length == 0) {
        // If there are no obstacles, we create a new one
        editingInformation.current.surface.obstacles.push({
          points: [],
        })
      }

      let obstacleToAddPointIndex = 0
      const obstacles = editingInformation.current.surface.obstacles

      for (let index = 0; index <= obstacles.length; index++) {
        if (obstacles[index].points.length < 4) {
          obstacleToAddPointIndex = index
          break
        } else if (
          obstacles[index].points.length == 4 &&
          index == obstacles.length - 1
        ) {
          // If the obstacle is complete, we create a new one
          editingInformation.current.surface.obstacles.push({
            points: [],
          })
          obstacleToAddPointIndex =
            editingInformation.current.surface.obstacles.length - 1
        }
      }

      // We add the point to the obstacle
      editingInformation.current.surface.obstacles[
        obstacleToAddPointIndex
      ].points.push(simplePointerInCanvas)

      if (
        editingInformation.current.surface.obstacles[obstacleToAddPointIndex]
          .points.length === 4
      ) {
        // If the point that we just added is the 4th point, we close the obstacle by drawing a polygon
        // We also remove the points from the surface
        fabricCanvas.add(
          new fabric.Polygon(
            editingInformation.current.surface.obstacles[
              obstacleToAddPointIndex
            ].points,
            {
              fill: OBSTACLE_POLYGON_FILL,
              stroke: OBSTACLE_POLYGON_STROKE,
              strokeWidth: 3,
              selectable: false,
              hoverCursor: 'default',
            },
          ),
        )
        for (const obstacleCircle of fabricCanvas
          .getObjects('circle')
          .filter((circle) => {
            return editingInformation.current.surface.obstacles[
              obstacleToAddPointIndex
            ].points.some(
              (point) => point.x === circle.left && point.y === circle.top,
            )
          }) as fabric.Circle[]) {
          fabricCanvas.remove(obstacleCircle)
        }
      } else {
        fabricCanvas.add(
          new fabric.Circle({
            radius: OBSTACLE_POINT_RADIUS,
            fill: OBSTACLE_POINT_COLOR,
            left: simplePointerInCanvas.x,
            top: simplePointerInCanvas.y,
            originX: 'center',
            originY: 'center',
            selectable: false,
          }),
        )
      }
      // In both cases, we force the canvas to render
      fabricCanvas.renderAll()
      return
    }, 300) // Delay of 300ms
  }
  return handleClickUp
}
