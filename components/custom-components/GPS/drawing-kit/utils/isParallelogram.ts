import { Point } from '../../SurfaceCanvasEditor'

export const isParallelogram = (points: Point[]): boolean => {
  if (points.length !== 4) return false

  const tolerance = 0.3
  /*
    The points must be in the following order:
     p1 -- p2
     |      |
     p4 -- p3
     */
  const [p1, p2, p3, p4] = points

  // We check if opposite sides are parallel, we calculate the leading coefficients
  // of the lines formed by the points and we check if they are equal
  // since the top and bottom sides are almost horizontal in most cases, we check how y evolves depending on x
  const topSideLeadingCoefficient = (p2.y - p1.y) / (p2.x - p1.x)
  const bottomSideLeadingCoefficient = (p3.y - p4.y) / (p3.x - p4.x)
  // since the left and right sides are almost vertical in most cases, we check how x evolves depending on y
  const leftSideLeadingCoefficient = (p4.x - p1.x) / (p4.y - p1.y)
  const rightSideLeadingCoefficient = (p3.x - p2.x) / (p3.y - p2.y)

  if (
    Math.abs(topSideLeadingCoefficient - bottomSideLeadingCoefficient) >
    tolerance
  ) {
    return false
  }
  if (
    Math.abs(leftSideLeadingCoefficient - rightSideLeadingCoefficient) >
    tolerance
  ) {
    return false
  }

  return true
}
