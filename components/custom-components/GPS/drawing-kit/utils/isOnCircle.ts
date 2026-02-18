/**
 * This function checks if a given position, in canvas coordinates system, is on a circle.
 */
export const isOnCircle = (
  position: { x: number; y: number },
  circle: fabric.Circle,
) => {
  const { x: circleCenterX, y: circleCenterY } = circle.getCenterPoint()
  const radius = circle.radius!
  const distanceFromCenter = Math.sqrt(
    Math.pow(position.x - circleCenterX, 2) +
      Math.pow(position.y - circleCenterY, 2),
  )
  return distanceFromCenter <= radius + 3
}
