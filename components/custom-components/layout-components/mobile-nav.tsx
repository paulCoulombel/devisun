import { Button } from '@/components/ui/button'
import {
  Sheet,
  SheetContent,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet'
import { Menu } from 'lucide-react'

import { DevisunLogo } from '../icons/devisun-logo'
import Link from 'next/link'
import { NavButton, NavButtonProps } from './nav-button'

export interface MobileNavProps {
  navButtonsProps: NavButtonProps[]
}

export default function MobileNav({ navButtonsProps }: MobileNavProps) {
  return (
    <Sheet>
      {/* Mobile Menu toggled by SheetTrigger*/}
      <SheetTrigger asChild>
        {/* Hamburger Button */}
        <Button variant="outline" size="icon" className="shrink-0 sm:hidden">
          <Menu className="h-5 w-5" />
          <span className="sr-only">Toggle navigation menu</span>
        </Button>
      </SheetTrigger>
      <SheetTitle className="hidden">Navigation menu</SheetTitle>
      <SheetContent side="left" className="flex flex-col">
        <nav className="grid gap-2 text-lg font-medium">
          <Link
            href="#"
            className="mb-4 flex items-center gap-2 pl-1 text-lg font-semibold"
          >
            <DevisunLogo className="h-14 w-14 fill-current" />
            <span className="text-2xl">Devisun</span>
          </Link>
          {navButtonsProps.map((navButtonProps, index) => {
            return <NavButton key={index} {...navButtonProps} />
          })}
        </nav>
      </SheetContent>
    </Sheet>
  )
}
