import { getRequestConfig } from 'next-intl/server'

export type Locale = 'fr'
export const locales = ['fr']

export default getRequestConfig(async () => {
  // Provide a static locale, fetch a user setting,
  // read from `cookies()`, `headers()`, etc.
  let locale = 'fr'

  return {
    locale,
    messages: (await import(`./messages/${locale}.json`)).default,
  }
})
