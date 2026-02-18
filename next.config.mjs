import createMDX from '@next/mdx'
import createNextIntlPlugin from 'next-intl/plugin'
const withNextIntl = createNextIntlPlugin()
const withMDX = createMDX()

// cspell: word sparticuz

/** @type {import('next').NextConfig} */
const nextConfig = {
  pageExtensions: ['js', 'jsx', 'md', 'mdx', 'ts', 'tsx'],
  // The `serverExternalPackages` option allows you to opt-out of bundling dependencies in your Server Components.
  serverExternalPackages: ['@sparticuz/chromium', 'puppeteer-core'],
}

export default withMDX(withNextIntl(nextConfig))
