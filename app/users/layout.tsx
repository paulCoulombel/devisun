'use client'
import {
  BookCheck,
  Database,
  Home,
  UsersRound,
  Zap,
  BarChart3,
} from 'lucide-react'

import BaseLayout, {
  NavButtonOutsideProps,
} from '@/components/custom-components/layout-components/base_layout'

export default function Layout({ children }: { children: React.ReactNode }) {
  const navButtonsOutsideProps: NavButtonOutsideProps[] = [
    {
      href: '/users/home',
      text: 'users.nav_buttons.home',
      icon: <Home />,
    },
    {
      href: '/users/quickQuote',
      text: 'users.nav_buttons.quick_quote',
      icon: <Zap />,
    },
    {
      href: '/users/database',
      text: 'users.nav_buttons.data_base',
      icon: <Database />,
    },
    {
      href: '/users/madeQuickQuotes',
      text: 'users.nav_buttons.made_quick_quotes',
      icon: <BookCheck />,
    },
    {
      href: '/users/organization-guests',
      text: 'users.nav_buttons.guests',
      icon: <UsersRound />,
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
