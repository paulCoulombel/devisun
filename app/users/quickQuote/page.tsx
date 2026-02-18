'use client'
import SpinnerPage from '@/components/custom-components/special-pages/spinner-page'
import { Button } from '@/components/ui/button'
import { Form } from '@/components/ui/form'
import { Toaster } from '@/components/ui/sonner'
import { WantedCoefficients } from '@/objects/type'
import { trpc } from '@/server/client'
import { GeoTiff } from '@/API/google/geoTiff'
import { zodResolver } from '@hookform/resolvers/zod'
import { useTranslations } from 'next-intl'
import { useRouter } from 'next/navigation'
import { useRef, useState } from 'react'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { z } from 'zod'
import { generateQuickQuoteFormSchema } from './formSchema'
import {
  compressCanvasToBase64,
  createSuperImposedImage,
} from './potentialSolarImage'
import { CustomerFormSection } from './sections/CustomerFormSection'
import { EquipmentFormSection } from './sections/EquipmentFormSection'
import { QuickQuoteNameFormSection } from './sections/QuickQuoteNameFormSection'
import { SurfaceFormSection } from './sections/SurfaceFormSection'

export default function QuickQuoteForm() {
  const quickQuoteT = useTranslations('users.quick_quote')
  const commonT = useTranslations('common')

  const quickQuoteFormSchema = generateQuickQuoteFormSchema(
    commonT,
    quickQuoteT,
  )
  const router = useRouter()
  const createQuickQuoteMutation = trpc.globalDR.createGlobalDR.useMutation({
    onSuccess: (id) => {
      router.push(`/users/madeQuickQuotes/dynamic/${id}`)
    },
    onError: () => {
      toast.error(quickQuoteT('error_creating_quick_quote'))
    },
  })
  const form = useForm<z.infer<typeof quickQuoteFormSchema>>({
    resolver: zodResolver(quickQuoteFormSchema),
    defaultValues: {
      quickQuoteName: '',
      usagePointId: '' as unknown as number,
      surfaces: [],
      structureId: '',
      cableDistance: '' as unknown as number,
    },
  })
  const ternarySliderRef = useRef<null | {
    getCoefficients: () => WantedCoefficients
  }>(null)

  const [installationGeoCoordinates, setInstallationGeoCoordinates] =
    useState<google.maps.LatLngLiteral | null>(null)

  const handleSubmit = async (data: z.infer<typeof quickQuoteFormSchema>) => {
    const geolocationSchema = z.object({
      longitude: z.coerce
        .number({
          message: commonT('mandatory_field'),
        })
        .gte(-180, {
          message: commonT('must_be_between', { min: -180, max: 180 }),
        })
        .lte(180, {
          message: commonT('must_be_between', { min: -180, max: 180 }),
        }),
      latitude: z.coerce
        .number({
          message: commonT('mandatory_field'),
        })
        .gte(-90, {
          message: commonT('must_be_between', { min: -90, max: 90 }),
        })
        .lte(90, {
          message: commonT('must_be_between', { min: -90, max: 90 }),
        }),
    })
    const parsedGeoCoordinates = geolocationSchema.safeParse({
      latitude: installationGeoCoordinates?.lat,
      longitude: installationGeoCoordinates?.lng,
    })
    if (!parsedGeoCoordinates.success) {
      toast.error(quickQuoteT('installation_position_required'))
      // Focus on the map trigger to allow the user to set the position
      const mapTrigger = document.getElementById('installation-map-trigger')
      if (mapTrigger) {
        mapTrigger.focus()
      }
      return
    }
    const wantedCoefs = ternarySliderRef.current?.getCoefficients()

    // Create superimposed image and compress it
    let compressedImageData: string | undefined = undefined
    if (annualFluxData.current && imageRGB && maskData.current) {
      const superimposedCanvas = createSuperImposedImage(
        annualFluxData.current,
        imageRGB,
        maskData.current,
      )
      superimposedImageRef.current = superimposedCanvas

      // Compress and convert to base64
      compressedImageData = await compressCanvasToBase64(
        superimposedCanvas,
        0.8,
      )
    }

    createQuickQuoteMutation.mutate({
      ...data,
      installationLatitude: parsedGeoCoordinates.data.latitude,
      installationLongitude: parsedGeoCoordinates.data.longitude,
      wantedCoefficients: wantedCoefs ?? {
        savingMoney: 1,
        quality: 1,
        power: 1,
      },
      imageWithSolarPotential: compressedImageData,
    })
  }
  const [imageRGB, setImageRGB] = useState<GeoTiff | null>(null)
  const annualFluxData = useRef<GeoTiff | null>(null)
  const maskData = useRef<number[][] | null>(null)

  // Add ref for the superimposed image
  const superimposedImageRef = useRef<HTMLCanvasElement | null>(null)

  const modifyMask = (points: { x: number; y: number }[]) => {
    if (!maskData.current || points.length !== 4) return

    // Find bounding box to limit the area we need to check
    const minX = Math.floor(Math.min(...points.map((p) => p.x)))
    const maxX = Math.ceil(Math.max(...points.map((p) => p.x)))
    const minY = Math.floor(Math.min(...points.map((p) => p.y)))
    const maxY = Math.ceil(Math.max(...points.map((p) => p.y)))

    // Ensure bounds are within mask dimensions
    const boundedMinX = Math.max(0, minX)
    const boundedMaxX = Math.min(maskData.current[0].length - 1, maxX)
    const boundedMinY = Math.max(0, minY)
    const boundedMaxY = Math.min(maskData.current.length - 1, maxY)

    // Create a copy of the mask data
    const newMaskData = maskData.current.map((row) => [...row])

    /**
     * Determines if a point is inside a polygon using the ray casting algorithm
     */
    function isPointInPolygon(
      point: { x: number; y: number },
      polygon: { x: number; y: number }[],
    ): boolean {
      const { x, y } = point
      let inside = false

      for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
        const xi = polygon[i].x
        const yi = polygon[i].y
        const xj = polygon[j].x
        const yj = polygon[j].y

        if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) {
          inside = !inside
        }
      }

      return inside
    }

    // Check each pixel in the bounding box to see if it's inside the polygon
    for (let y = boundedMinY; y <= boundedMaxY; y++) {
      for (let x = boundedMinX; x <= boundedMaxX; x++) {
        if (isPointInPolygon({ x, y }, points)) {
          newMaskData[y][x] = 1
        }
      }
    }

    maskData.current = newMaskData
  }
  const {
    mutateAsync: getSurfacesInformationMutation,
    isPending: isGettingSurfacesInformation,
  } = trpc.surface.getSurfaceInformation.useMutation({
    onSuccess(data) {
      setImageRGB(data.rgb)
      annualFluxData.current = data.annualFlux
      maskData.current = Array.from({ length: data.rgb.height }, () =>
        Array.from({ length: data.rgb.width }, () => 0),
      )
    },
    onError(error) {
      console.error('getSurfacesInformationMutation error', error)
    },
  })
  const getSurfacesInformation = (position: google.maps.LatLngLiteral) => {
    getSurfacesInformationMutation({
      location: {
        lat: position.lat,
        lng: position.lng,
      },
    })
  }

  if (createQuickQuoteMutation.isPending) return <SpinnerPage />

  return (
    <>
      <Form {...form}>
        <form
          onSubmit={form.handleSubmit(handleSubmit)}
          className="flex flex-col gap-4 lg:gap-6"
        >
          <QuickQuoteNameFormSection />
          <CustomerFormSection
            installationGeoCoordinates={installationGeoCoordinates}
            setInstallationGeoCoordinates={setInstallationGeoCoordinates}
            getSurfacesInformation={getSurfacesInformation}
          />
          <SurfaceFormSection
            installationPosition={installationGeoCoordinates}
            imageRGB={imageRGB}
            modifyMask={modifyMask}
            isGettingSurfacesInformation={isGettingSurfacesInformation}
          />
          <EquipmentFormSection ternarySliderRef={ternarySliderRef} />
          <Button type="submit">{quickQuoteT('submit')}</Button>
        </form>
      </Form>
      <Toaster richColors />
    </>
  )
}
