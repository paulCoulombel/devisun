'use client'
import BaseLayout, {
  NavButtonOutsideProps,
} from '@/components/custom-components/layout-components/base_layout'
import { Home, MessageCircle } from 'lucide-react'
import { UserRoundPen } from 'lucide-react'

export default function Layout({ children }: { children: React.ReactNode }) {
  const navButtonsOutsideProps: NavButtonOutsideProps[] = [
    {
      href: '/admin/home',
      text: 'admin.nav_buttons.home',
      icon: <Home />,
    },
    {
      href: '/admin/dataConsoElecConsent',
      text: 'admin.nav_buttons.consents',
      icon: <UserRoundPen />,
    },
    {
      href: '/admin/contactInformation',
      text: 'admin.nav_buttons.contact_information',
      icon: <MessageCircle />,
    },
  ]
  return (
    <BaseLayout
      logoSectionHref="/"
      navButtonsOutsideProps={navButtonsOutsideProps}
    >
      {children}
    </BaseLayout>
  )
}
