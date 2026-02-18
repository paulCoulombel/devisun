import { Toaster } from '@/components/ui/sonner'

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <main className="relative h-[100vh] w-full">
      {children}
      <Toaster richColors />
    </main>
  )
}
