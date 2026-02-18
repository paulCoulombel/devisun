import { Button } from '@/components/ui/button'
import { DevisunLogo } from '../icons/devisun-logo'
import Link from 'next/link'

export function LandingPageHeader() {
  return (
    <header
      className={
        'fixed left-0 right-0 top-0 z-50 flex justify-between bg-black p-4 shadow-md backdrop-blur-sm'
      }
    >
      <div className="flex items-center gap-3">
        <DevisunLogo className="h-10 w-10 fill-current text-foreground" />
        <span className="text-2xl font-bold text-white">Devisun</span>
      </div>

      <Button asChild variant="outline" className="border-primary">
        <Link href="/auth/login">Se connecter</Link>
      </Button>
    </header>
  )
}
