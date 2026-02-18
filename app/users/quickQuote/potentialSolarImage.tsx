import { GeoTiff } from '@/API/google/geoTiff'
import { useRef } from 'react'

// Update the createSuperImposedImage function to return the canvas
export const createSuperImposedImage = (
  annualFluxData: GeoTiff,
  imageRGB: GeoTiff,
  maskData: number[][] | null,
): HTMLCanvasElement => {
  // First render the RGB background
  const rgbCanvas = renderRGB(imageRGB)

  // Then render the annual flux with Google's official palette
  const fluxCanvas = renderPalette({
    data: annualFluxData,
    mask: maskData ?? undefined,
    colors: [
      '#4B0082',
      '#800080',
      '#FF0000',
      '#FF4500',
      '#FFA500',
      '#FFD700',
      '#FFFF66',
    ],
    min: 0,
    max: 1500,
  })

  // Blend them together with adjusted transparency
  const blendedCanvas = blendCanvasesWithTransparency(
    rgbCanvas,
    fluxCanvas,
    maskData,
    0.7, // Opacity for building areas
    0.4, // Higher transparency for non-building areas
  )

  return blendedCanvas
}

/**
 * Compresses a canvas to a base64 string with specified quality
 * @param canvas - The canvas element to compress
 * @param quality - Compression quality (0-1, where 1 is highest quality)
 * @returns Promise<string> - Base64 encoded compressed image
 */
export async function compressCanvasToBase64(
  canvas: HTMLCanvasElement,
  quality: number = 1,
): Promise<string> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error('Failed to create blob from canvas'))
          return
        }

        const reader = new FileReader()
        reader.onload = () => {
          if (typeof reader.result === 'string') {
            resolve(reader.result)
          } else {
            reject(new Error('Failed to convert blob to base64'))
          }
        }
        reader.onerror = () => reject(new Error('FileReader error'))
        reader.readAsDataURL(blob)
      },
      'image/jpeg', // Use JPEG for better compression
      quality,
    )
  })
}

export function renderRGB(rgb: GeoTiff, mask?: number[][]): HTMLCanvasElement {
  // Create an HTML canvas to draw the image.
  // https://www.w3schools.com/tags/canvas_createimagedata.asp
  const canvas = document.createElement('canvas')

  // Set the canvas size to the mask size if it's available,
  // otherwise set it to the RGB data layer size.
  canvas.width = rgb.width
  canvas.height = rgb.height

  // Get the canvas image data buffer.
  const ctx = canvas.getContext('2d')!
  const img = ctx.getImageData(0, 0, canvas.width, canvas.height)

  // Fill in every pixel in the canvas with the corresponding RGB layer value.
  // Since Javascript doesn't support multidimensional arrays or tensors,
  // everything is stored in flat arrays and we have to keep track of the
  // indices for each row and column ourselves.
  for (let y = 0; y < canvas.height; y++) {
    for (let x = 0; x < canvas.width; x++) {
      // RGB index keeps track of the RGB layer position.
      // This is multiplied by the deltas since it might be a different
      // size than the image size.
      const rgbIdx = y * rgb.width + x
      // Mask index keeps track of the mask layer position.

      // Image index keeps track of the canvas image position.
      // HTML canvas expects a flat array with consecutive RGBA values.
      // Each value in the image buffer must be between 0 and 255.
      // The Alpha value is the transparency of that pixel,
      // if a mask was not provided, we default to 255 which is opaque.
      const imgIdx = y * canvas.width * 4 + x * 4
      img.data[imgIdx + 0] = rgb.rasters[0][rgbIdx] // Red
      img.data[imgIdx + 1] = rgb.rasters[1][rgbIdx] // Green
      img.data[imgIdx + 2] = rgb.rasters[2][rgbIdx] // Blue
      img.data[imgIdx + 3] = mask // Alpha
        ? mask[y][x] * 255
        : 255
    }
  }

  // Draw the image data buffer into the canvas context.
  ctx.putImageData(img, 0, 0)
  return canvas
}

/**
 * Renders a single value GeoTiff image into an HTML canvas.
 *
 * The GeoTiff image must include 1 raster (band) which contains
 * the values we want to display.
 *
 * @param  {GeoTiff}  data    GeoTiff with the values of interest.
 * @param  {number[][]}  mask    Optional mask for transparency, defaults to opaque.
 * @param  {string[]} colors  Hex color palette, defaults to ['000000', 'ffffff'].
 * @param  {number}   min     Minimum value of the data range, defaults to 0.
 * @param  {number}   max     Maximum value of the data range, defaults to 1.
 * @param  {number}   index   Raster index for the data, defaults to 0.
 * @return {HTMLCanvasElement}  Canvas element with the rendered image.
 */
export function renderPalette({
  data,
  mask,
  colors,
  min,
  max,
  index,
}: {
  data: GeoTiff
  mask?: number[][]
  colors?: string[]
  min?: number
  max?: number
  index?: number
}): HTMLCanvasElement {
  // First create a palette from a list of hex colors.
  const palette = createPalette(colors ?? ['000000', 'ffffff'])
  // Normalize each value of our raster/band of interest into indices,
  // such that they always map into a value within the palette.
  const indices = data.rasters[index ?? 0]
    .map((x) => normalize(x, max ?? 1, min ?? 0))
    .map((x) => Math.round(x * (palette.length - 1)))
  return renderRGB(
    {
      ...data,
      // Map each index into the corresponding RGB values.
      rasters: [
        indices.map((i: number) => palette[i].r),
        indices.map((i: number) => palette[i].g),
        indices.map((i: number) => palette[i].b),
      ],
    },
    mask,
  )
}

/**
 * Creates an {r, g, b} color palette from a hex list of colors.
 *
 * Each {r, g, b} value is a number between 0 and 255.
 * The created palette is always of size 256, regardless of the number of
 * hex colors passed in. In between values are interpolated.
 *
 * @param  {string[]} hexColors  List of hex colors for the palette.
 * @return {{r, g, b}[]}         RGB values for the color palette.
 */
export function createPalette(
  hexColors: string[],
): { r: number; g: number; b: number }[] {
  // Map each hex color into an RGB value.
  const rgb = hexColors.map(colorToRGB)
  // Create a palette with 256 colors derived from our rgb colors.
  const size = 256
  const step = (rgb.length - 1) / (size - 1)
  return Array(size)
    .fill(0)
    .map((_, i) => {
      // Get the lower and upper indices for each color.
      const index = i * step
      const lower = Math.floor(index)
      const upper = Math.ceil(index)
      // Interpolate between the colors to get the shades.
      return {
        r: linearInterpolation(rgb[lower].r, rgb[upper].r, index - lower),
        g: linearInterpolation(rgb[lower].g, rgb[upper].g, index - lower),
        b: linearInterpolation(rgb[lower].b, rgb[upper].b, index - lower),
      }
    })
}

/**
 * Convert a hex color into an {r, g, b} color.
 *
 * @param  {string} color  Hex color like 0099FF or #0099FF.
 * @return {{r, g, b}}     RGB values for that color.
 */
export function colorToRGB(color: string): { r: number; g: number; b: number } {
  const hex = color.startsWith('#') ? color.slice(1) : color
  return {
    r: parseInt(hex.substring(0, 2), 16),
    g: parseInt(hex.substring(2, 4), 16),
    b: parseInt(hex.substring(4, 6), 16),
  }
}

/**
 * Normalizes a number to a given data range.
 *
 * @param  {number} x    Value of interest.
 * @param  {number} max  Maximum value in data range, defaults to 1.
 * @param  {number} min  Minimum value in data range, defaults to 0.
 * @return {number}      Normalized value.
 */
export function normalize(x: number, max: number = 1, min: number = 0): number {
  const y = (x - min) / (max - min)
  return clamp(y, 0, 1)
}

/**
 * Calculates the linear interpolation for a value within a range.
 *
 * @param  {number} x  Lower value in the range, when `t` is 0.
 * @param  {number} y  Upper value in the range, when `t` is 1.
 * @param  {number} t  "Time" between 0 and 1.
 * @return {number}    In between value for that "time".
 */
export function linearInterpolation(x: number, y: number, t: number): number {
  return x + t * (y - x)
}

/**
 * Clamps a value to always be within a range.
 *
 * @param  {number} x    Value to clamp.
 * @param  {number} min  Minimum value in the range.
 * @param  {number} max  Maximum value in the range.
 * @return {number}      Clamped value.
 */
export function clamp(x: number, min: number, max: number): number {
  return Math.min(Math.max(x, min), max)
}

/**
 * Blends two canvases together with transparency control for building and non-building areas
 */
export function blendCanvasesWithTransparency(
  background: HTMLCanvasElement,
  overlay: HTMLCanvasElement,
  mask: number[][] | null,
  buildingOpacity: number = 0.4,
  nonBuildingOpacity: number = 0.8,
): HTMLCanvasElement {
  const canvas = document.createElement('canvas')
  canvas.width = background.width
  canvas.height = background.height

  const ctx = canvas.getContext('2d')!
  const bgImageData = ctx.createImageData(canvas.width, canvas.height)
  const overlayImageData = ctx.createImageData(canvas.width, canvas.height)

  // Get image data from both canvases
  const bgCtx = background.getContext('2d')!
  const overlayCtx = overlay.getContext('2d')!
  const bgData = bgCtx.getImageData(0, 0, background.width, background.height)
  const overlayData = overlayCtx.getImageData(
    0,
    0,
    overlay.width,
    overlay.height,
  )

  // Blend pixel by pixel with different opacity based on mask
  for (let i = 0; i < bgData.data.length; i += 4) {
    const pixelIndex = i / 4
    const y = Math.floor(pixelIndex / canvas.width)
    const x = pixelIndex % canvas.width
    const maskValue = mask ? mask[y][x] : 1

    // Use different opacity based on whether pixel is on building or not
    const opacity = maskValue > 0.5 ? buildingOpacity : nonBuildingOpacity

    // Background pixels
    const bgR = bgData.data[i]
    const bgG = bgData.data[i + 1]
    const bgB = bgData.data[i + 2]

    // Overlay pixels
    const overlayR = overlayData.data[i]
    const overlayG = overlayData.data[i + 1]
    const overlayB = overlayData.data[i + 2]

    // Blend colors
    bgImageData.data[i] = bgR * (1 - opacity) + overlayR * opacity
    bgImageData.data[i + 1] = bgG * (1 - opacity) + overlayG * opacity
    bgImageData.data[i + 2] = bgB * (1 - opacity) + overlayB * opacity
    bgImageData.data[i + 3] = 255 // Full alpha
  }

  ctx.putImageData(bgImageData, 0, 0)
  return canvas
}

/**
 * Color scale component for displaying the legend
 */
export function ColorScale({
  colors,
  min,
  max,
  unit,
}: {
  colors: string[]
  min: number
  max: number
  unit: string
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  if (canvasRef.current) {
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')!

    canvas.width = 200
    canvas.height = 20

    const palette = createPalette(colors)
    const imageData = ctx.createImageData(canvas.width, canvas.height)

    for (let x = 0; x < canvas.width; x++) {
      const colorIndex = Math.round((x / canvas.width) * (palette.length - 1))
      const color = palette[colorIndex]

      for (let y = 0; y < canvas.height; y++) {
        const pixelIndex = (y * canvas.width + x) * 4
        imageData.data[pixelIndex] = color.r
        imageData.data[pixelIndex + 1] = color.g
        imageData.data[pixelIndex + 2] = color.b
        imageData.data[pixelIndex + 3] = 255
      }
    }

    ctx.putImageData(imageData, 0, 0)
  }

  return (
    <div className="flex flex-col items-center gap-1">
      <canvas ref={canvasRef} className="rounded border border-primary/30" />
      <div className="flex w-full justify-between text-xs text-muted-foreground">
        <span>
          {min} {unit}
        </span>
        <span>
          {max} {unit}
        </span>
      </div>
    </div>
  )
}
