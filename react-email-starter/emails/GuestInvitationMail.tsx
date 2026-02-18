import { Button, Column, Heading, Hr, Row, Text } from '@react-email/components'
import DefaultDevisunMailTemplate from '../templates/DefaultDevisunMailTemplate'

//cspell:disable

export default function GuestInvitationEmail({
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
            {organizationName} vous invite à partager votre consommation.
          </Heading>
        </Column>
      </Row>
      <Hr />
      <Row>
        <Column className="text-center">
          <Text>
            Vous avez été invité à partager vos données de consommation
            éléctrique à {organizationName} via notre service Devisun.
          </Text>
          <Text>
            Ces données ne seront accessibles qu'aux entreprises que vous avez
            explicitement autorisées. Elles permetteront à ces entreprises de
            faire des simulations d'installation solaires très détaillées sur
            Devisun.
          </Text>
          <Text>
            Pour une présentation plus détaillée ainsi que pour donner votre
            consentement, veuillez cliquer sur le bouton ci-dessous.
          </Text>
        </Column>
      </Row>
      <Row>
        <Column className="flex w-full justify-center">
          <Button
            href={link}
            className="rounded bg-primary px-3 py-2 font-medium leading-4 text-primary-foreground"
          >
            Accéder au parcours client
          </Button>
        </Column>
      </Row>
    </DefaultDevisunMailTemplate>
  )
}
