import { orderPoints } from '../../StaticMap'
import { Point } from '../../SurfaceCanvasEditor'

export const computePolygonDimensions = (polygon: Point[]) => {
  if (polygon.length !== 4) {
    throw new Error('Polygon must have exactly 4 points')
  }

  const [p1, p2, p3, p4] = orderPoints(polygon)
  // The points must be in the following order:
  // p1 -- p2
  // |      |
  // p4 -- p3

  // The width and height are the average of the two opposite sides of the polygon
  const width = (Math.abs(p2.x - p1.x) + Math.abs(p3.x - p4.x)) / 2
  const height = (Math.abs(p3.y - p2.y) + Math.abs(p4.y - p1.y)) / 2

  return { width, height }
}
