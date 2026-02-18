import {
  Column,
  Font,
  Head,
  Heading,
  Hr,
  Html,
  Img,
  Row,
  Section,
  Tailwind,
  Text,
  pixelBasedPreset,
} from '@react-email/components'

//cspell:disable

export default function DefaultDevisunMailTemplate({
  imageBaseUrl,
  children,
}: {
  imageBaseUrl: string
  children?: React.ReactNode
}) {
  // Use the base url to load images both in production and in preview modes.
  return (
    <Tailwind
      config={{
        presets: [pixelBasedPreset],
        theme: {
          extend: {
            colors: {
              primary: '#F7B500',
              'primary-foreground': '#633E0F',
              background: '#FFFFFF',
              foreground: '#140F0D',
            },
          },
        },
      }}
    >
      <Html>
        <Head>
          <Font
            fontFamily="Inter"
            fallbackFontFamily="Verdana"
            webFont={{
              url: 'https://fonts.gstatic.com/s/inter/v13/UcCo3FwrK3iLTcviYwY.woff2',
              format: 'woff2',
            }}
            fontWeight={400}
            fontStyle="normal"
          />
        </Head>
        <Section className="p-8">
          <Row>
            <Column align="center">
              <table style={{ margin: '0 auto' }}>
                <tr>
                  <td style={{ verticalAlign: 'middle', paddingRight: '8px' }}>
                    <Img
                      className="h-16 w-16"
                      src={`${imageBaseUrl}/devisun-logo.png`}
                    />
                  </td>
                  <td style={{ verticalAlign: 'middle' }}>
                    <Heading as="h1" className="text-4xl font-extrabold">
                      Devisun
                    </Heading>
                  </td>
                </tr>
              </table>
            </Column>
          </Row>
          <Hr className="!border-4 !border-primary" />
          {children}
          <Hr />
          <Row>
            <Column>
              <Text className="text-center">
                Devisun SAS
                <br />
                <a href="devisun.fr">devisun.fr</a>
              </Text>
            </Column>
          </Row>
        </Section>
      </Html>
    </Tailwind>
  )
}
