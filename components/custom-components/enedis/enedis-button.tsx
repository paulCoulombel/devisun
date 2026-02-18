import { Button } from '@/components/ui/button'
import EnedisButtonImage from '@/public/EnedisButtonImage.png'
import { trpc } from '@/server/client'
import Image from 'next/image'
import { useRouter, useSearchParams } from 'next/navigation'

export type EnedisButtonProps = {}

/**
 * This component holds the url parsing logic. It calls the createConsent mutation on click, then redirects to Enedis website.
 */
export function EnedisButton({}: EnedisButtonProps) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const invitationId = searchParams.get('invitationId')
  const { mutateAsync: createConsent } = trpc.enedis.createConsent.useMutation()
  return (
    <Button
      className="my-4 h-auto w-auto p-0"
      onClick={async () => {
        //We use the id of the created consent as a state
        const state = await createConsent({
          guestInvitationId: invitationId || '',
          isLinkyUsagePoint: true,
        })
        const consentDuration = 'P2Y'
        const consentUrl =
          'https://mon-compte-particulier.enedis.fr/dataconnect/v1/oauth2/authorize'
        router.push(
          `${consentUrl}?client_id=${process.env.NEXT_PUBLIC_ENEDIS_CLIENT_ID}&duration=${consentDuration}&response_type=code&state=${state}`,
        )
      }}
    >
      <Image src={EnedisButtonImage} alt="Enedis Button" />
    </Button>
  )
}
