'use client'
import FormError from '@/components/custom-components/forms/form-error'
import FormSuccess from '@/components/custom-components/forms/form-success'
import { Spinner } from '@/components/custom-components/spinner'
import { Button } from '@/components/ui/button'
import backgroundImage from '@/public/thanks-background.png'
import confetti from 'canvas-confetti'
import { useTranslations } from 'next-intl'
import Image from 'next/image'
import Link from 'next/link'
import { useEffect } from 'react'

type GuestCreatedPageBaseProps = {
  organizationName: string
  guestFirstName: string
}
type GuestCreatedPageProps =
  | (GuestCreatedPageBaseProps & {
      isLinkyUsagePoint: true
      hasUpdatedConsumption: boolean
      isFetchingConsumption: boolean
      invitationId: string
    })
  | (GuestCreatedPageBaseProps & {
      isLinkyUsagePoint: false
    })
export default function GuestCreatedPage({
  organizationName,
  guestFirstName,
  ...props
}: GuestCreatedPageProps) {
  const guestsT = useTranslations('users.guests')
  useEffect(() => {
    const waitThenFire = async () => {
      await new Promise((resolve) => setTimeout(resolve, 1000))
      fireConfetti()
    }
    waitThenFire()
  }, [])

  const fireConfetti = () => {
    const windowWidth = window.innerWidth
    const end = Date.now() + 1.25 * 1000 // 3 seconds
    const colors = ['#F4A700', '#550000 ', '#F6BE00 ', '#f8deb1']

    const frame = () => {
      if (Date.now() > end) return

      if (windowWidth > 768) {
        confetti({
          particleCount: 2,
          angle: 60,
          spread: 55,
          startVelocity: 60,
          origin: { x: -0.1, y: 0.75 },
          colors: colors,
        })
        confetti({
          particleCount: 2,
          angle: 120,
          spread: 55,
          startVelocity: 60,
          origin: { x: 1.1, y: 0.75 },
          colors: colors,
        })
      } else {
        confetti({
          particleCount: 2,
          angle: -90,
          spread: 75,
          startVelocity: 30,
          origin: { x: 0.5, y: -0.5 },
          colors: colors,
        })
      }

      requestAnimationFrame(frame)
    }

    frame()
  }
  return (
    <>
      <Image
        src={backgroundImage}
        alt="Background"
        layout="fill"
        objectFit="cover"
        quality={100}
      />
      <main className="relative m-auto flex h-screen w-screen max-w-[min(95%,48rem)] flex-col items-center justify-center">
        <h1 className="z-10 flex flex-col items-center text-center text-6xl font-extrabold text-primary lg:flex-row lg:text-7xl">
          {guestsT('thanks_for_your_trust')}
        </h1>
        <p className="z-10 mt-4 w-full text-center text-2xl text-white">
          {guestsT('your_profile_has_been_created', {
            organizationName,
            guestFirstName,
          })}
        </p>
        {props.isLinkyUsagePoint ? (
          props.isFetchingConsumption ? (
            <div className="text-md mt-4 flex w-full items-center gap-x-2 rounded-sm bg-yellow-500/15 p-3 text-yellow-500">
              <Spinner className="h-8 w-8 flex-shrink-0 fill-current" />
              <span>{guestsT('fetching_consumption_data')}</span>
            </div>
          ) : props.hasUpdatedConsumption ? (
            <FormSuccess
              className="mt-4"
              message={guestsT('consumption_data_is_available', {
                organizationName,
              })}
            />
          ) : (
            <>
              <FormError
                className="mt-4"
                message={guestsT('consumption_data_is_not_available')}
              />
              <Button variant="destructive" className="mt-4" asChild>
                <Link
                  href={`/guests/consent/dataConsoElec?invitationId=${props.invitationId}`}
                >
                  {guestsT('access_second_service')}
                </Link>
              </Button>
            </>
          )
        ) : null}
      </main>
    </>
  )
}
