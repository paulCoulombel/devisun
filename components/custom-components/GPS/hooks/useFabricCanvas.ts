import { GeoTiff } from '@/API/google/geoTiff'
import { fabric } from 'fabric'
import { useEffect, useRef, useState } from 'react'

/**
 * This hook sets up a fabric canvas and loads the image from the given pixel data onto it.
 * @param imageData
 * @returns
 */
export const useFabricCanvas = (imageData: GeoTiff) => {
  const canvasContainerRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  /** This ref is useFul to avoid multiple execution of the useEffect in the same re-render cycle,
   * that would cause the instance of fabric canvas to be duplicated */
  const shouldCreateInstanceRef = useRef(true)
  const [fabricCanvas, setFabricCanvas] = useState<fabric.Canvas | null>(null)
  useEffect(() => {
    if (
      !canvasRef.current ||
      !canvasContainerRef.current ||
      !shouldCreateInstanceRef.current ||
      fabricCanvas
    ) {
      return
    }
    const canvas = new fabric.Canvas(canvasRef.current, {
      width: canvasContainerRef.current.clientWidth,
      height: canvasContainerRef.current.clientHeight,
    })
    canvas.defaultCursor = 'crosshair'
    setFabricCanvas(canvas)
    shouldCreateInstanceRef.current = false

    const loadImageFromPixelData = async (
      pixelData: GeoTiff,
      fabricCanvas: fabric.Canvas,
    ): Promise<void> => {
      let width: number,
        height: number,
        rChannel: number[],
        gChannel: number[],
        bChannel: number[]
      if (!pixelData?.rasters || pixelData.rasters.length < 3) return
      width = pixelData.width
      height = pixelData.height
      rChannel = pixelData.rasters[0]
      gChannel = pixelData.rasters[1]
      bChannel = pixelData.rasters[2]

      // Create a temporary canvas to convert pixel data to image
      const tempCanvas = document.createElement('canvas')
      tempCanvas.width = width
      tempCanvas.height = height
      const ctx = tempCanvas.getContext('2d')

      if (!ctx) return

      const imageData = ctx.createImageData(width, height)

      // Convert pixel data to RGBA format
      for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
          const pixelIndex = y * width + x
          const rgbaIndex = pixelIndex * 4

          imageData.data[rgbaIndex] = rChannel[pixelIndex] // R
          imageData.data[rgbaIndex + 1] = gChannel[pixelIndex] // G
          imageData.data[rgbaIndex + 2] = bChannel[pixelIndex] // B
          imageData.data[rgbaIndex + 3] = 255 // A (fully opaque)
        }
      }

      ctx.putImageData(imageData, 0, 0)
      const dataURL = tempCanvas.toDataURL()

      const img = await new Promise<fabric.Image>((resolve) => {
        fabric.Image.fromURL(dataURL, (image) => {
          image.set({
            originX: 'left',
            originY: 'top',
          })
          resolve(image)
        })
      })
      fabricCanvas.setBackgroundImage(
        img,
        fabricCanvas.renderAll.bind(fabricCanvas),
      )
      fabricCanvas.selection = false
    }

    loadImageFromPixelData(imageData, canvas)
  }, [imageData])

  useEffect(() => {
    // We clean up the canvas when the component unmounts
    return () => {
      if (fabricCanvas) {
        fabricCanvas.dispose()
      }
    }
  }, [])

  return { canvasContainerRef, canvasRef, fabricCanvas }
}
