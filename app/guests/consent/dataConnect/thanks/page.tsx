'use client'
import BasicErrorPage from '@/components/custom-components/special-pages/basic-error-page'
import BasicPage from '@/components/custom-components/special-pages/basic-page'
import SpinnerPage from '@/components/custom-components/special-pages/spinner-page'
import { trpc } from '@/server/client'
import { MailCheck } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { useSearchParams } from 'next/navigation'
import { useEffect } from 'react'
import GuestCreatedPage from '../../GuestCreatedPage'

export default function Page() {
  const searchParams = useSearchParams()

  const commonT = useTranslations('common')
  const publicT = useTranslations('public')
  const {
    data: guestBasicInformation,
    isLoading: isActivatingConsent,
    isError: hasFailedToCreateGuest,
  } = trpc.enedis.activateConsent.useQuery({
    state: searchParams.get('state') || '',
    usagePointId: searchParams.get('usage_point_id') || '',
    emailVerificationToken: searchParams.get('email_verification_token') || '',
  })

  const {
    mutate,
    isSuccess: hasUpdatedConsumption,
    isPending: isUpdatingConsumption,
  } = trpc.enedis.updateGuestConsumptionWithDataConnectHandler.useMutation()

  useEffect(() => {
    // Once the guest has been created, we can fetch their consumption data
    if (guestBasicInformation) {
      mutate({ usagePointId: guestBasicInformation.usagePointId })
    }
  }, [guestBasicInformation])

  if (isActivatingConsent) return <SpinnerPage />

  if (!guestBasicInformation || hasFailedToCreateGuest) {
    return (
      <BasicErrorPage
        title={commonT('oops_error')}
        content={commonT('unexpected_error')}
      />
    )
  }

  if (guestBasicInformation.hasSentEmail) {
    return (
      <BasicPage
        title={publicT('confirmation_mail_sent')}
        content={publicT('consent_confirmation_explanation', {
          organization: guestBasicInformation.organizationName,
        })}
        icon={<MailCheck />}
      />
    )
  }

  // We're in the regular case where the guest has just been created
  return (
    <GuestCreatedPage
      invitationId={guestBasicInformation.invitationId}
      organizationName={guestBasicInformation.organizationName}
      guestFirstName={guestBasicInformation.guestFirstName || ''}
      isLinkyUsagePoint={true}
      hasUpdatedConsumption={hasUpdatedConsumption}
      isFetchingConsumption={isUpdatingConsumption}
    />
  )
}
