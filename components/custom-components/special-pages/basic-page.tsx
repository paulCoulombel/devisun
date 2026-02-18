import { Button } from '@/components/ui/button'
import Link from 'next/link'
import React from 'react'

export interface BasicPageProps {
  title: string
  icon?: React.ReactNode
  content: string
  redirect?: { text: string; href: string }
}

export default function BasicPage({
  icon,
  title,
  content,
  redirect,
}: BasicPageProps) {
  return (
    <div className="relative h-screen w-full">
      <article className="absolute left-1/2 top-1/2 flex -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-4 rounded border-primary p-6">
        <div className="flex gap-4">
          {React.cloneElement(icon as React.ReactElement<any>, {
            className: 'h-16 w-16',
          })}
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
