'use client'
import { GeoTiff } from '@/API/google/geoTiff'
import { QuickQuoteFormData } from '@/app/users/quickQuote/formSchema'
import { Button } from '@/components/ui/button'
import {
  Credenza,
  CredenzaContent,
  CredenzaDescription,
  CredenzaFooter,
  CredenzaTitle,
  CredenzaTrigger,
} from '@/components/ui/credenza'
import { Toaster } from '@/components/ui/sonner'
import { customRoundFloat } from '@/lib/utils/formatters'
import { useTranslations } from 'next-intl'
import { useRef, useState } from 'react'
import { FieldValues, UseFieldArrayAppend } from 'react-hook-form'
import { toast } from 'sonner'
import { Matrix } from 'ts-matrix'
import {
  EditingInformation,
  Point,
  SurfaceCanvasEditor,
  SurfaceCanvasEditorRef,
} from './SurfaceCanvasEditor'
import { isParallelogram } from './drawing-kit/utils/isParallelogram'

interface StaticMapProps {
  image: GeoTiff | null
  mapCenter: google.maps.LatLngLiteral | null
  appendSurface: UseFieldArrayAppend<FieldValues, 'surfaces'>
  modifyMask: (points: Point[]) => void
  isLoading: boolean
}
type FormSurface = QuickQuoteFormData['surfaces'][number]

/**
 * This function orders the points of a polygon in the following order ( with x going from left to right and y going from top to bottom):
 * p1 -- p2
 * |      |
 * p4 -- p3
 */
export const orderPoints = (points: { x: number; y: number }[]) => {
  const pointsSortedByNorm = points
    .map((point) => ({
      ...point,
      norm: Math.sqrt(point.x ** 2 + point.y ** 2),
    }))
    .sort((a, b) => a.norm - b.norm)

  // p1 is the closest point to the origin (0, 0)
  const p1 = pointsSortedByNorm[0]
  // p3 is the farthest point from the origin (0, 0)
  const p3 = pointsSortedByNorm[3]

  const remainingPoints = [pointsSortedByNorm[1], pointsSortedByNorm[2]]

  const pointsSortedByXDistanceToP1 = remainingPoints.sort(
    (a, b) => Math.abs(a.x - p1.x) - Math.abs(b.x - p1.x),
  )

  // p4 is the point among the remaining points that is closest to p1 in terms of x distance
  const p4 = pointsSortedByXDistanceToP1[0]
  // p2 is the last point
  const p2 = pointsSortedByXDistanceToP1[1]

  return [p1, p2, p3, p4]
}
export const StaticMap = ({
  image,
  mapCenter,
  appendSurface,
  modifyMask,
  isLoading,
}: StaticMapProps) => {
  const [isOpen, setIsOpen] = useState<boolean>(false)
  const gpsT = useTranslations('users.gps')
  const commonT = useTranslations('common')
  const surfaceCanvasEditorRef = useRef<SurfaceCanvasEditorRef | null>(null)

  /**
   * This function accesses the surfaceCanvasEditorRef and calls the getSurface method to retrieve the surface data.
   * Then, it makes sure that every polygon (surface and obstacles) is a rectangle.
   * Then, it transforms the polygons so they fit the form surface format
   * Then, it calculates the real dimensions of the surface and obstacles.
   * It returns the surface to be inserted in the form.
   */
  const transformPolygonsToFormSurface = (
    surfaceData: EditingInformation['surface'],
  ): { success: true; formSurface: FormSurface } | { success: false } => {
    const surface = surfaceData.points
    const obstacles = surfaceData.obstacles.map((obstacle) => obstacle.points)
    const allPolygons = [surface, ...obstacles]
    if (!allPolygons.every((polygon) => isParallelogram(polygon))) {
      toast.error(gpsT('all_polygons_must_be_rectangular'))
      return { success: false }
    }
    /*
    The points must be in the following order:
      p1 -- p2
      |      |
      p4 -- p3
     */
    const [p1, p2, p3, p4] = orderPoints(surface)

    // Calculate rotation angle more accurately using the longest side
    const topSideLength = Math.sqrt((p2.x - p1.x) ** 2 + (p2.y - p1.y) ** 2)
    const leftSideLength = Math.sqrt((p4.x - p1.x) ** 2 + (p4.y - p1.y) ** 2)

    // Use the longer side to calculate the primary rotation angle
    const primaryAngle =
      topSideLength >= leftSideLength
        ? Math.atan2(p2.y - p1.y, p2.x - p1.x)
        : Math.atan2(p4.y - p1.y, p4.x - p1.x)

    /**
     * We call A the canvas coordinates system and B the surface coordinates system.
     * The goal is to transform the points from A to B. This can be achieved by finding the basis change matrix that goes from A to B.
     * The basis change matrix is a 3x3 matrix that transforms the coordinates of a point in A to its coordinates in B.
     * It's the inverse of the matrix that transforms the coordinates of a point in B to its coordinates in A.
     * The matrix that transforms the coordinates of a point in B to its coordinates in A is obtained by putting together a rotation matrix and a translation matrix.
     * The rotation matrix is obtained by expressing the base vectors of B in terms of the base vectors of A.
     */
    const rotationMatrix = new Matrix(2, 2, [
      [Math.cos(-primaryAngle), -Math.sin(-primaryAngle)],
      [Math.sin(-primaryAngle), Math.cos(-primaryAngle)],
    ])

    const newBasisOrigin = p1

    const PIXEL_TO_METER_RATIO = 0.1

    // Calculate surface dimensions in the rotated coordinate system
    const rotatedSurfacePoints = surface.map((point) => {
      const translated = {
        x: point.x - newBasisOrigin.x,
        y: point.y - newBasisOrigin.y,
      }
      const rotated = rotationMatrix.multiply(
        new Matrix(2, 1, [[translated.x], [translated.y]]),
      )
      return { x: Math.abs(rotated.at(0, 0)), y: Math.abs(rotated.at(1, 0)) }
    })

    const minX = Math.min(...rotatedSurfacePoints.map((p) => p.x))
    const maxX = Math.max(...rotatedSurfacePoints.map((p) => p.x))
    const minY = Math.min(...rotatedSurfacePoints.map((p) => p.y))
    const maxY = Math.max(...rotatedSurfacePoints.map((p) => p.y))

    const surfaceWidth = Math.abs(maxX - minX)
    const surfaceHeight = Math.abs(maxY - minY)

    const formattedSurface: FormSurface = {
      dimension: {
        X: customRoundFloat(surfaceWidth * PIXEL_TO_METER_RATIO, 2),
        Y: customRoundFloat(surfaceHeight * PIXEL_TO_METER_RATIO, 2),
      },
      orientation: Math.round(primaryAngle * (180 / Math.PI)),
      slope: NaN,
      obstacles: obstacles.map((obstacle) => {
        // Transform obstacle points to the surface coordinate system
        const rotatedObstaclePoints = obstacle.map((point) => {
          const translated = {
            x: point.x - newBasisOrigin.x,
            y: point.y - newBasisOrigin.y,
          }
          const rotated = rotationMatrix.multiply(
            new Matrix(2, 1, [[translated.x], [translated.y]]),
          )
          return {
            x: Math.abs(rotated.at(0, 0)),
            y: Math.abs(rotated.at(1, 0)),
          }
        })

        const obstacleMinX = Math.min(...rotatedObstaclePoints.map((p) => p.x))
        const obstacleMaxX = Math.max(...rotatedObstaclePoints.map((p) => p.x))
        const obstacleMinY = Math.min(...rotatedObstaclePoints.map((p) => p.y))
        const obstacleMaxY = Math.max(...rotatedObstaclePoints.map((p) => p.y))

        const obstacleWidth = Math.abs(obstacleMaxX - obstacleMinX)
        const obstacleHeight = Math.abs(obstacleMaxY - obstacleMinY)

        // Calculate offset from surface origin (p1 in rotated coordinates)
        const offSetX = obstacleMinX
        const offSetY = obstacleMinY

        return {
          width: customRoundFloat(obstacleWidth * PIXEL_TO_METER_RATIO, 2),
          height: customRoundFloat(obstacleHeight * PIXEL_TO_METER_RATIO, 2),
          offSetX: customRoundFloat(offSetX * PIXEL_TO_METER_RATIO, 2),
          offSetY: customRoundFloat(offSetY * PIXEL_TO_METER_RATIO, 2),
        }
      }),
    }

    return { success: true, formSurface: formattedSurface }
  }
  return (
    <>
      {image && mapCenter ? (
        <Credenza open={isOpen} onOpenChange={setIsOpen}>
          <CredenzaTrigger asChild>
            <Button type="button">{gpsT('add_surface_gps')}</Button>
          </CredenzaTrigger>
          <CredenzaDescription>{''}</CredenzaDescription>
          <CredenzaContent className="flex flex-col items-center p-2">
            <CredenzaTitle>{gpsT('add_surface_gps')}</CredenzaTitle>
            <SurfaceCanvasEditor image={image} ref={surfaceCanvasEditorRef} />
            <CredenzaFooter className="flex w-full flex-row !justify-center">
              <Button
                type="button"
                variant="destructive"
                onClick={() => {
                  setIsOpen(false)
                }}
              >
                {gpsT('cancel')}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  const surfaceData =
                    surfaceCanvasEditorRef.current?.getSurface()
                  if (!surfaceData) {
                    toast.error(gpsT('no_surface_drawn'))
                    return
                  }
                  const result = transformPolygonsToFormSurface(surfaceData)
                  if (result.success) {
                    appendSurface({
                      ...result.formSurface,
                      slope: '',
                    })
                    modifyMask(surfaceData.points)
                    toast.success(gpsT('surface_added'))
                    setIsOpen(false)
                  }
                }}
              >
                {gpsT('validate')}
              </Button>
            </CredenzaFooter>
          </CredenzaContent>
        </Credenza>
      ) : (
        <Button disabled>
          {isLoading ? commonT('loading') : gpsT('add_surface_gps')}
        </Button>
      )}
      <Toaster richColors />
    </>
  )
}
