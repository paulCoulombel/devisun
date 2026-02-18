import { Button } from '@/components/ui/button'
import { CircleX } from 'lucide-react'
import Link from 'next/link'

export interface BasicErrorPageProps {
  title: string
  content: string
  redirect?: { text: string; href: string }
}

export default function BasicErrorPage({
  title,
  content,
  redirect,
}: BasicErrorPageProps) {
  return (
    <div className="relative h-screen w-full">
      <article className="absolute left-1/2 top-1/2 flex -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-4">
        <div className="flex gap-4">
          <CircleX className="h-10 w-10" />
          <h1 className="text-4xl font-bold">{title}</h1>
        </div>
        <p className="text-center text-lg">{content}</p>
        {!!redirect && (
          <Button asChild size="lg" className="mt-4 text-lg">
            <Link href={redirect?.href}>{redirect?.text}</Link>
          </Button>
        )}
      </article>
    </div>
  )
}
