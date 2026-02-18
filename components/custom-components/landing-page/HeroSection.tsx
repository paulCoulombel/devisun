import { Button } from '@/components/ui/button'
import { ArrowDown } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
//cspell:disable
export default function LandingPageHeroSection() {
  return (
    <section className="relative mt-[72px] flex h-[calc(100vh-72px)] items-center justify-center gap-8 bg-[linear-gradient(151deg,rgba(20,18,6,0.8)_49%,rgba(207,168,12,1)_100%)] p-6 lg:p-10">
      <Image
        fill
        className="absolute -z-10 h-full object-cover"
        src="/solar_panel_texture.png"
        alt="solar panel texture"
      />
      <div className="flex w-full flex-col gap-4 md:w-[60%]">
        <h1 className="text-4xl font-bold text-foreground sm:text-5xl md:text-6xl">
          Soyez <span className="text-primary">2x</span> plus convaincants lors
          des premiers rendez&#8209;vous&nbsp;!
        </h1>
        <p className="max-w-[50ch] text-lg">
          En quelques minutes, vous pourrez montrer à vos prospects des
          simulations d'installations solaires très précises et basées sur des
          données réelles.
        </p>
        <Button asChild>
          <Link href="#contact-form">Obtenir votre démo</Link>
        </Button>
      </div>
      <div className="relative hidden aspect-square w-[40%] md:block">
        <Image
          fill
          //width={200}
          //height={200}
          src="businessman-office.svg"
          alt="A businessman discussing with a customer."
        ></Image>
      </div>
      <ArrowDown className="absolute bottom-2 left-1/2 z-20 h-12 w-12 -translate-x-1/2" />
    </section>
  )
}
