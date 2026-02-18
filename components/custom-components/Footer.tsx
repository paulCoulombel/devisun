'use client'
import { useTranslations } from 'next-intl'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

// cspell: word COULOMBEL Storyset

export default function Footer() {
  const footerT = useTranslations('footer')
  const pathname = usePathname()
  const isExtended = pathname === '/'
  const illustrations =
    pathname === '/'
      ? [
          {
            name: 'Storyset',
            href: 'https://storyset.com/people',
          },
        ]
      : []
  if (pathname.startsWith('/users/madeQuickQuotes/pdf/')) {
    return null
  }
  return (
    <>
      {isExtended ? (
        <footer className="bg-gray-900 px-4 py-12 text-white">
          <div className="mx-auto max-w-6xl">
            <div className="mb-8 grid gap-8 md:grid-cols-4">
              <div>
                <h4 className="mb-3 font-semibold">{footerT('resources')}</h4>
                <div className="space-y-2 text-sm text-gray-300">
                  {illustrations.map((illustration) => (
                    <Link
                      key={illustration.name}
                      className="block hover:text-primary"
                      href={illustration.href}
                    >
                      {footerT('illustrations_by')} {illustration.name}
                    </Link>
                  ))}
                </div>
              </div>
              <div>
                <h4 className="mb-3 font-semibold">Contact</h4>
                <div className="space-y-2 text-sm text-gray-300">
                  <Link
                    href="mailto:contact@devisun.fr"
                    className="hover:text-primary"
                  >
                    Email: contact@devisun.fr
                  </Link>
                </div>
              </div>

              <div>
                <h4 className="mb-3 font-semibold">
                  {footerT('legal_mentions')}
                </h4>
                <div className="space-y-2 text-sm text-gray-300">
                  <Link
                    href="/policyPages/legalNotice"
                    className="block hover:text-primary"
                  >
                    {footerT('legal_mentions')}
                  </Link>
                  <Link
                    href="/policyPages/privacyPolicy"
                    className="block hover:text-primary"
                  >
                    {footerT('privacy_policy')}
                  </Link>
                  <Link
                    href="/policyPages/GCU"
                    className="block hover:text-primary"
                  >
                    {footerT('terms_of_service')}
                  </Link>
                </div>
              </div>

              <div>
                <h4 className="mb-3 font-semibold">{footerT('company')}</h4>
                <div className="space-y-2 text-sm text-gray-300">
                  <span>SAS Devisun</span>
                  <br />
                  <span>{footerT('leaders')}: Paul COULOMBEL & Nils RAGOT</span>
                  <br />
                  <span>{footerT('hosting')} Vercel Inc.</span>
                  <br />
                </div>
              </div>
            </div>

            <div className="border-t border-gray-700 pt-8 text-center text-sm text-gray-400">
              <span>
                &copy; 2025 Devisun. {' ' + footerT('all_rights_reserved')}
              </span>
            </div>
          </div>
        </footer>
      ) : (
        <footer className="px-4 py-10 text-white">
          <div className="text-center text-sm text-gray-400">
            <span>
              &copy; 2025 Devisun. {' ' + footerT('all_rights_reserved')}
              <br />
            </span>
            <Link
              href="/policyPages/legalNotice"
              className="hover:text-primary"
            >
              {footerT('legal_mentions') + ' '}
            </Link>
            <span>&nbsp;|&nbsp;</span>
            <Link
              href="/policyPages/privacyPolicy"
              className="hover:text-primary"
            >
              {' ' + footerT('privacy_policy') + ' '}
            </Link>
            <span>&nbsp;|&nbsp;</span>
            <Link href="/policyPages/GCU" className="hover:text-primary">
              {' ' + footerT('terms_of_service')}
            </Link>
          </div>
        </footer>
      )}
    </>
  )
}
