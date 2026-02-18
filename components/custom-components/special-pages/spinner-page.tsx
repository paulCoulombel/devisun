import { Spinner } from '../spinner'

export default function SpinnerPage({ text }: { text?: string }) {
  return (
    <div className="relative h-screen w-full">
      <article className="absolute left-1/2 top-1/2 flex -translate-x-1/2 -translate-y-1/2 flex-col gap-2">
        <Spinner className="h-8 w-8" />
        <p className="text-lg">{text}</p>
      </article>
    </div>
  )
}
