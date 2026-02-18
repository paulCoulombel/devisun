import { Button, Column, Heading, Hr, Row, Text } from '@react-email/components'
import DefaultDevisunMailTemplate from '../templates/DefaultDevisunMailTemplate'

//cspell:disable

export default function ResetPasswordEmail({
  imageBaseUrl,
  link,
}: {
  imageBaseUrl: string
  link: string
}) {
  return (
    <DefaultDevisunMailTemplate imageBaseUrl={imageBaseUrl}>
      <Row>
        <Column>
          <Heading as="h2" className="text-center">
            Réinitialisez votre mot de passe
          </Heading>
        </Column>
      </Row>
      <Hr />
      <Row>
        <Column>
          <Text className="text-center">
            Une demande de réinitialisation de mot de passe a été effectuée pour
            le compte associé à cette adresse email.
          </Text>
        </Column>
      </Row>
      <Row>
        <Column className="flex w-full justify-center">
          <Button
            href={link}
            className="rounded bg-primary px-3 py-2 font-medium leading-4 text-primary-foreground"
          >
            Réinitialiser mon mot de passe
          </Button>
        </Column>
      </Row>
      <Row>
        <Column>
          <Text className="text-center">
            <span className="font-semibold underline">Remarque</span> : Si vous
            n'êtes pas à l'origine de cette demande, veuillez ignorer ce mail.
          </Text>
        </Column>
      </Row>
    </DefaultDevisunMailTemplate>
  )
}
