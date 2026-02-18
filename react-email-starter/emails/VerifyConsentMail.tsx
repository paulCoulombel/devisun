import { Button, Column, Heading, Hr, Row, Text } from '@react-email/components'
import DefaultDevisunMailTemplate from '../templates/DefaultDevisunMailTemplate'

//cspell:disable

export default function VerifyConsentMail({
  imageBaseUrl,
  link,
  organizationName = 'OrganizationPlaceholder',
}: {
  imageBaseUrl: string
  link: string
  organizationName: string
}) {
  return (
    <DefaultDevisunMailTemplate imageBaseUrl={imageBaseUrl}>
      <Row>
        <Column>
          <Heading as="h2" className="text-center">
            Validez votre consentement pour partager votre consommation avec{' '}
            <span className="underline">{organizationName}</span>.
          </Heading>
        </Column>
      </Row>
      <Hr />
      <Row>
        <Column>
          <Text className="text-center">
            Si vous recevez ce mail, c'est que vous avez par le passé donné
            votre consentement pour que Devisun collecte vos données de
            consommation et les transmette à une première entreprise. Puis vous
            êtes ensuite repassés par le parcours client afin d'autoriser une
            autre entreprise,{' '}
            <span className="font-semibold underline">{organizationName}</span>,{' '}
            à accéder à vos données.
          </Text>
        </Column>
      </Row>
      <Row>
        <Column className="flex w-full justify-center">
          <Button
            href={link}
            className="rounded bg-primary px-3 py-2 font-medium leading-4 text-primary-foreground"
          >
            Autoriser la transmission
          </Button>
        </Column>
      </Row>
      <Row>
        <Column>
          <Text className="text-center">
            <span className="font-semibold underline">Remarque</span> : Si vous
            n'êtes pas à l'origine de cette démarche, veuillez ignorer ce mail.
          </Text>
        </Column>
      </Row>
    </DefaultDevisunMailTemplate>
  )
}
