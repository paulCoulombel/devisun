'use client'
import { WantedCoefficients } from '@/objects/type'
import { BadgeCheck, BadgeDollarSign, BatteryCharging } from 'lucide-react'
import { useTranslations } from 'next-intl'
import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from 'react'
import Triangle from './triangle'
import clsx from 'clsx'

export interface TernarySliderProps {
  triangleClassName?: string
  containerClassName?: string
  coefsContainerClassName?: string
  defaultValues?: WantedCoefficients
}

const TernarySlider = forwardRef(function TernarySlider(
  {
    coefsContainerClassName,
    containerClassName,
    triangleClassName,
    defaultValues,
  }: TernarySliderProps,
  ref,
) {
  //Naming convention : the div where the dot moves is called background
  const t = useTranslations('users.quick_quote')
  const backgroundRef = useRef<HTMLDivElement>(null)
  const dotRef = useRef<HTMLDivElement>(null)
  const isMouseDown = useRef(false)
  const hasTouchStartedOnTheDot = useRef(false)
  const observerRef = useRef<ResizeObserver | null>(null)
  const [backgroundClientRect, setBackgroundClientRect] =
    useState<DOMRect | null>(null)
  const [dotPositionInBackground, setDotPositionInBackground] = useState({
    x: 0,
    y: 0,
  })
  const scale = backgroundClientRect?.width
    ? backgroundClientRect?.width / 100
    : 1
  const previousScale = useRef(scale)
  const { qualityCoefficient, economicalCoefficient, powerCoefficient } =
    calculateCoefficients()
  useImperativeHandle(ref, () => {
    return {
      getCoefficients(): WantedCoefficients {
        return {
          quality: qualityCoefficient,
          savingMoney: economicalCoefficient,
          power: powerCoefficient,
        }
      },
    }
  })

  useEffect(() => {
    //This useEffect is called only when mounting the component, it :
    // - sets the backgroundClientRect state using a ref on the background div so the component knows its position on the page
    // - sets the position of the dot in the middle of the triangle once it knows the scale
    // - adds an event listener on scroll on the window so each time the user scrolls, the backgroundClientRect is updated
    if (backgroundRef.current) {
      setBackgroundClientRect(backgroundRef.current.getBoundingClientRect())
      const scale = backgroundRef.current.getBoundingClientRect().width
        ? backgroundRef.current.getBoundingClientRect().width / 100
        : 1
      previousScale.current = scale
      if (!defaultValues) {
        // No default values, the dot is centered.
        setDotPositionInBackground({
          x: 50 * scale,
          y: 60 * scale,
        })
      } else {
        // Default values are provided, we need to calculate the dot position from the provided coefficients :
        const bisectorLength = 75 * scale
        const y = (1 - defaultValues.quality) * bisectorLength + 10 * scale
        const dotProjection = {
          x:
            (1 - defaultValues.savingMoney) *
              bisectorLength *
              Math.cos(Math.PI / 6) +
            6.7 * scale,
          y:
            85 * scale -
            (1 - defaultValues.savingMoney) *
              bisectorLength *
              Math.sin(Math.PI / 6),
        }
        const savingMoneySlope = -Math.tan(Math.PI / 6)
        // Thanks to line equations and using normal vectors, we deduced the following formula for x :
        const x =
          -(savingMoneySlope * y) +
          savingMoneySlope * dotProjection.y +
          dotProjection.x
        setDotPositionInBackground({ x, y })
      }
    }
    const handleScroll = () => {
      if (backgroundRef.current) {
        setBackgroundClientRect(backgroundRef.current.getBoundingClientRect())
      }
    }
    window.addEventListener('scroll', handleScroll)

    return () => {
      window.removeEventListener('scroll', handleScroll)
    }
  }, [])

  useEffect(() => {
    //These event listeners will update backgroundClientRect state when the
    // background div itself is resized and replace the dot in the same position, adapted with the scale

    // The call to the .observe() method invokes the resizeObserver callback, which is causing performance issues
    // the call_back will change the initialCall value to false and return on the first line, to cancel this behavior.
    let initialCall = true
    const resizeObserver = new ResizeObserver(
      (entries: ResizeObserverEntry[]) => {
        if (initialCall) {
          initialCall = false
          return
        }
        if (backgroundRef.current) {
          setBackgroundClientRect(backgroundRef.current.getBoundingClientRect())
          const currentScale = backgroundRef.current.getBoundingClientRect()
            .width
            ? backgroundRef.current.getBoundingClientRect().width / 100
            : 1
          setDotPositionInBackground({
            x:
              (dotPositionInBackground.x / previousScale.current) *
              currentScale,
            y:
              (dotPositionInBackground.y / previousScale.current) *
              currentScale,
          })
          previousScale.current = currentScale
        }
      },
    )
    if (backgroundRef.current) {
      resizeObserver.observe(backgroundRef.current)
    }
    observerRef.current = resizeObserver

    return () => {
      if (observerRef.current) {
        observerRef.current.disconnect()
      }
    }
  }, [dotPositionInBackground.x, dotPositionInBackground.y])

  function calculateCoefficients() {
    //This function calculates the coefficients and returns an object containing the 3 of them
    const bisectorLength = 75 * scale

    //quality coefficient :
    const dotProjectionOnQuality = dotPositionInBackground.y - 10 * scale
    const qualityCoefficient = 1 - dotProjectionOnQuality / bisectorLength

    //economical coefficient
    //alpha is the angle on the economical vertex between the base of the triangle and the segment connecting the economical vertex to the dot
    const alpha = Math.atan(
      (85 * scale - dotPositionInBackground.y) /
        (dotPositionInBackground.x - 6.7 * scale),
    )
    const distanceBetweenEconomicalVertexAndDot =
      (dotPositionInBackground.x - 6.7 * scale) / Math.cos(alpha)
    const dotProjectionOnEconomical =
      distanceBetweenEconomicalVertexAndDot * Math.cos(alpha - Math.PI / 6)
    const economicalCoefficient = 1 - dotProjectionOnEconomical / bisectorLength

    //power coefficient
    //beta is the angle on the power vertex between the base of the triangle and the segment connecting the power vertex to the dot
    const beta = Math.atan(
      (85 * scale - dotPositionInBackground.y) /
        (93.3 * scale - dotPositionInBackground.x),
    )
    const distanceBetweenPowerVertexAndDot =
      (93.3 * scale - dotPositionInBackground.x) / Math.cos(beta)
    const dotProjectionOnPower =
      distanceBetweenPowerVertexAndDot * Math.cos(beta - Math.PI / 6)
    const powerCoefficient = 1 - dotProjectionOnPower / bisectorLength

    return { qualityCoefficient, economicalCoefficient, powerCoefficient }
  }

  function areCoordinatesInTriangle(x: number, y: number) {
    //This utility function tells if coordinates are inside the triangle or not
    return (
      y < 85 * scale &&
      y > -1.73 * x + 96.6 * scale &&
      y > 1.73 * x - 76.5 * scale
    )
  }

  function handleMouseDown(e: React.MouseEvent) {
    e.stopPropagation()
    isMouseDown.current = true
  }

  function handleMouseUp(e: React.MouseEvent) {
    e.stopPropagation()
    isMouseDown.current = false
  }

  function handleMouseLeave(e: React.MouseEvent) {
    e.stopPropagation()
    isMouseDown.current = false
  }

  function handleMouseMove(e: React.MouseEvent) {
    if (!backgroundRef.current) return
    const offsetX = backgroundRef.current.getBoundingClientRect()?.left
    const offsetY = backgroundRef.current.getBoundingClientRect()?.top
    const mouseXInBackground = e.clientX - offsetX
    const mouseYInBackground = e.clientY - offsetY
    if (!isMouseDown.current) return
    const isMouseInTriangle = areCoordinatesInTriangle(
      mouseXInBackground,
      mouseYInBackground,
    )
    if (!isMouseInTriangle) return
    //The click is pressed and the mouse is inside the triangle, we can move the dot by setting the state to the mouse position
    setDotPositionInBackground({
      x: mouseXInBackground,
      y: mouseYInBackground,
    })
  }

  function handleTouchStart(e: React.TouchEvent) {
    hasTouchStartedOnTheDot.current = e.touches[0].target === dotRef.current
  }

  function handleTouchMove(e: TouchEvent) {
    if (!backgroundRef.current) return
    const offsetX = backgroundRef.current.getBoundingClientRect()?.left
    const offsetY = backgroundRef.current.getBoundingClientRect()?.top
    if (!hasTouchStartedOnTheDot.current) return
    e.preventDefault()
    const touch = e.touches[0]
    const touchXInBackground = touch.clientX - offsetX
    const touchYInBackground = touch.clientY - offsetY
    const isTouchInTriangle = areCoordinatesInTriangle(
      touchXInBackground,
      touchYInBackground,
    )
    if (!isTouchInTriangle) return
    setDotPositionInBackground({
      x: touchXInBackground,
      y: touchYInBackground,
    })
  }
  useEffect(() => {
    //This useEffect runs on each re-render, it updates an event listener that
    // is not passive (allowing to use event.preventDefault() in the handler) to the "touchmove" event
    // Before adding the newVersion of the event listener, it removes the old one (in the return function)
    const backgroundDiv = backgroundRef.current
    if (backgroundDiv)
      backgroundDiv.addEventListener('touchmove', (e) => handleTouchMove(e), {
        passive: false,
      })
    return () => {
      if (backgroundDiv)
        backgroundDiv.removeEventListener('touchmove', (e) =>
          handleTouchMove(e),
        )
    }
  })

  return (
    <div className={containerClassName}>
      <div className={clsx('relative aspect-square', triangleClassName)}>
        <Triangle />
        <div
          data-vaul-no-drag
          ref={backgroundRef}
          onMouseMove={(e) => {
            handleMouseMove(e)
          }}
          onMouseLeave={(e) => {
            handleMouseLeave(e)
          }}
          onMouseUp={(e) => {
            handleMouseUp(e)
          }}
          onTouchStart={(e) => handleTouchStart(e)}
          className="absolute inset-0 z-20 bg-transparent"
        >
          <div
            ref={dotRef}
            onMouseDown={(e) => {
              handleMouseDown(e)
            }}
            className="absolute h-6 w-6 -translate-x-1/2 -translate-y-1/2 cursor-grab rounded-full bg-primary"
            style={{
              left: `${Math.floor(dotPositionInBackground.x)}px`,
              top: `${Math.floor(dotPositionInBackground.y)}px`,
            }}
          ></div>
        </div>
      </div>
      <div className={coefsContainerClassName}>
        <span className="flex text-nowrap rounded-sm border bg-background p-4">
          <BadgeCheck className="mr-2 h-6 w-6" />
          {t('quality')} : {Math.round(qualityCoefficient * 100) / 100}
        </span>
        <span className="flex text-nowrap rounded-sm border bg-background p-4">
          <BatteryCharging className="mr-2 h-6 w-6" />
          {t('power')} : {Math.round(powerCoefficient * 100) / 100}
        </span>
        <span className="flex text-nowrap rounded-sm border bg-background p-4">
          <BadgeDollarSign className="mr-2 h-6 w-6" />
          {t('economical')} : {Math.round(economicalCoefficient * 100) / 100}
        </span>
      </div>
    </div>
  )
})

export default TernarySlider
