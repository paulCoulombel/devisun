import type { MDXComponents } from 'mdx/types'

export function useMDXComponents(components: MDXComponents): MDXComponents {
  return {
    h1: ({ children }) => (
      <h1 className="pb-3 pt-6 text-4xl font-extrabold text-primary">
        {children}
      </h1>
    ),
    h2: ({ children }) => (
      <h2 className="pb-3 pt-5 text-3xl font-bold">{children}</h2>
    ),
    h3: ({ children }) => (
      <h3 className="pb-2 pt-4 text-2xl font-semibold">{children}</h3>
    ),
    h4: ({ children }) => (
      <h4 className="pb-2 pt-4 text-xl font-medium">{children}</h4>
    ),
    h5: ({ children }) => (
      <h5 className="pb-1.5 pt-3 text-lg font-medium">{children}</h5>
    ),
    h6: ({ children }) => (
      <h6 className="pb-1.5 pt-3 text-base font-medium">{children}</h6>
    ),
    p: ({ children }) => (
      <p className="pb-3 text-base font-normal leading-relaxed">{children}</p>
    ),
    hr: () => <hr className="my-8 border-gray-200" />,

    ul: ({ children }) => (
      <ul className="list-disc space-y-2 pb-3 pl-5">{children}</ul>
    ),

    ol: ({ children }) => (
      <ol className="list-decimal space-y-2 pb-3 pl-5">{children}</ol>
    ),

    li: ({ children }) => (
      <li className="text-base leading-relaxed">{children}</li>
    ),
    blockquote: ({ children }) => (
      <blockquote className="border-l-4 border-primary/50 bg-primary/10 p-4 text-primary-foreground">
        {children}
      </blockquote>
    ),
    ...components,
  }
}
