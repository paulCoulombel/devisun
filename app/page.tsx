'use client'
import LandingPageBenefitsSection from '@/components/custom-components/landing-page/BenefitsSection'
import LandingPageChartsSection from '@/components/custom-components/landing-page/ChartsSection'
import LandingPageContactForm from '@/components/custom-components/landing-page/ContactFormSection'
import { LandingPageFeaturesSection } from '@/components/custom-components/landing-page/FeaturesSection'
import { LandingPageHeader } from '@/components/custom-components/landing-page/Header'
import LandingPageHeroSection from '@/components/custom-components/landing-page/HeroSection'
import { useTranslations } from 'next-intl'
import { useTheme } from 'next-themes'
import { useEffect } from 'react'
{
  /* cspell:disable */
}
export default function Home() {
  const { setTheme } = useTheme()
  useEffect(() => {
    setTheme('dark')
  }, [setTheme])
  return (
    <main className="relative min-h-screen w-full">
      <LandingPageHeader />
      <LandingPageHeroSection />
      <LandingPageFeaturesSection />
      <LandingPageChartsSection />
      <LandingPageBenefitsSection />
      <LandingPageContactForm />
      {/* CTA Section */}
    </main>
  )
}
