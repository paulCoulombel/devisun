import { TRPCError } from '@trpc/server'
import { cookies } from 'next/headers'
import { z } from 'zod'
import { createFinalPagePdfInputSchema } from './pdf.schema'
// cspell: word authjs networkidle0 sparticuz

export const createFinalPagePdfHandler = async ({
  input: {
    quickQuoteId,
    isFrozen,
    pricePowerSection,
    rentabilitySection,
    chartsSection,
    bestInverterCombinationSection,
    equipmentSection,
    customerSection,
    priceDetailsSection,
    panelsPerSurfaceSection,
    surfacesSection,
    displayedMonths,
  },
}: {
  input: z.infer<typeof createFinalPagePdfInputSchema>
}) => {
  let browser
  try {
    const isVercel = !!process.env.VERCEL_ENV
    let puppeteer: any,
      launchOptions: any = {
        headless: true,
      }
    const cookieName = isVercel
      ? '__Secure-authjs.session-token'
      : 'authjs.session-token'
    const cookiesSession = (await cookies()).get(cookieName)
    if (!cookiesSession) {
      throw new Error(`No ${cookieName} cookie found`)
    }

    if (isVercel) {
      const chromium = (await import('@sparticuz/chromium')).default
      puppeteer = await import('puppeteer-core')
      launchOptions = {
        ...launchOptions,
        args: chromium.args,
        executablePath: await chromium.executablePath(),
      }
    } else {
      launchOptions = {
        ...launchOptions,
        executablePath: process.env.PUPPETEER_EXECUTABLE_PATH,
      }
      puppeteer = await import('puppeteer')
    }

    browser = await puppeteer.launch(launchOptions)
    const page = await browser.newPage()
    await page.setCookie(
      {
        name: cookiesSession.name,
        value: cookiesSession.value,
        domain: process.env.DOMAIN?.split('//')[1] || 'www.devisun.fr',
        path: '/',
        secure: isVercel,
      },
      {
        // to remove the cookie banner
        name: 'localConsent',
        value: 'true',
        domain: process.env.DOMAIN?.split('//')[1] || 'www.devisun.fr',
        path: '/',
      },
    )

    const pathNameStart = isVercel
      ? `https://www.devisun.fr/users/madeQuickQuotes/pdf/${quickQuoteId}?`
      : `http://localhost:3000/users/madeQuickQuotes/pdf/${quickQuoteId}?`

    await page.goto(
      pathNameStart +
        `isFrozen=${isFrozen}` +
        `&pricePowerSection=${pricePowerSection}` +
        `&rentabilitySection=${rentabilitySection}` +
        `&chartsSection=${chartsSection}` +
        `&bestInverterCombinationSection=${bestInverterCombinationSection}` +
        `&equipmentSection=${equipmentSection}` +
        `&customerSection=${customerSection}` +
        `&panelsPerSurfaceSection=${panelsPerSurfaceSection}` +
        `&surfacesSection=${surfacesSection}` +
        `&priceDetailsSection=${priceDetailsSection}` +
        `&displayedMonths=${JSON.stringify(displayedMonths)}`,
      {
        waitUntil: 'networkidle0',
      },
    )
    // This waits for the #data-ready element to be present in the page (meaning the the finalPage information has been loaded)
    await page.waitForSelector('#data-ready', { timeout: 10000 })
    // Wait an additional 500ms to let animations end (like the count up of the numbers)
    await new Promise((resolve) => setTimeout(resolve, 500))

    const pdfBuffer = await page.pdf({
      format: 'A4',
      printBackground: true,
      margin: {
        top: '18mm',
        bottom: '18mm',
        left: '10mm',
        right: '10mm',
      },
    })
    await browser.close()

    // return in base64 because tRPC does not support Buffer directly
    return { pdfBase64: Buffer.from(pdfBuffer).toString('base64') }
  } catch (error) {
    if (browser) {
      await browser.close()
    }
    console.error(error)
    throw new TRPCError({
      code: 'INTERNAL_SERVER_ERROR',
      message: 'Error generating PDF',
    })
  }
}
