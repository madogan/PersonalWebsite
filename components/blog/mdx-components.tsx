import { isValidElement, type ReactNode } from 'react'
import { MermaidDiagram } from '@/components/blog/mermaid-diagram'
import { cn } from '@/lib/utils'

function getMermaidChartFromPre(children: ReactNode): string | null {
  if (!isValidElement(children)) {
    return null
  }

  const codeProps = children.props as { className?: string; children?: ReactNode }
  const codeClass = typeof codeProps.className === 'string' ? codeProps.className : ''
  if (!codeClass.includes('language-mermaid') && !codeClass.includes('mermaid')) {
    return null
  }

  const inner = codeProps.children
  if (typeof inner === 'string') {
    return inner
  }
  if (Array.isArray(inner)) {
    return inner.map((part) => (typeof part === 'string' ? part : String(part))).join('')
  }
  if (inner != null) {
    return String(inner)
  }
  return null
}

type MdxProps = {
  className?: string
  children?: React.ReactNode
} & Record<string, unknown>

type MdxComponentsMap = Record<string, React.ComponentType<MdxProps>>

export function useMDXComponents(components: MdxComponentsMap): MdxComponentsMap {
  return {
    h1: ({ className, ...props }: MdxProps) => (
      <h2
        className={cn(
          'mb-4 mt-8 text-3xl font-bold tracking-tight md:text-4xl',
          'text-left font-display text-foreground',
          className
        )}
        {...props}
      />
    ),
    h2: ({ className, ...props }: MdxProps) => (
      <h2
        className={cn(
          'mb-4 mt-8 text-3xl font-bold tracking-tight md:text-4xl',
          'text-left font-display text-foreground',
          className
        )}
        {...props}
      />
    ),
    h3: ({ className, ...props }) => (
      <h3
        className={cn(
          'mb-3 mt-6 text-2xl font-semibold tracking-tight md:text-3xl',
          'text-left font-display text-foreground',
          className
        )}
        {...props}
      />
    ),
    h4: ({ className, ...props }) => (
      <h4
        className={cn(
          'mb-2 mt-4 text-xl font-semibold md:text-2xl',
          'text-left font-display text-foreground',
          className
        )}
        {...props}
      />
    ),
    p: ({ className, ...props }) => (
      <p
        className={cn(
          'mb-4 text-base leading-7 text-foreground/90',
          'text-left font-sans',
          className
        )}
        {...props}
      />
    ),
    a: ({ className, ...props }) => (
      <a
        className={cn(
          'text-accent-cyan underline decoration-accent-cyan underline-offset-4 hover:text-accent-cyan/80',
          'transition-colors duration-200',
          'font-medium',
          'break-words [overflow-wrap:anywhere]',
          className
        )}
        {...props}
      />
    ),
    ul: ({ className, ...props }) => (
      <ul
        className={cn(
          'mb-4 list-outside list-disc space-y-2 text-foreground/90',
          'pl-6',
          className
        )}
        {...props}
      />
    ),
    ol: ({ className, ...props }) => (
      <ol
        className={cn(
          'mb-4 list-outside list-decimal space-y-2 text-foreground/90',
          'pl-6',
          className
        )}
        {...props}
      />
    ),
    li: ({ className, ...props }) => (
      <li className={cn('leading-7', className)} {...props} />
    ),
    blockquote: ({ className, ...props }) => (
      <blockquote
        className={cn(
          'my-4 border-l border-notebook-divider py-2 pl-4',
          'rounded-r-md bg-accent/5 italic text-foreground/80',
          className
        )}
        {...props}
      />
    ),
    code: ({ className, ...props }) => (
      <code
        className={cn(
          'relative rounded bg-foreground/10 px-[0.3rem] py-[0.2rem]',
          'font-mono text-sm text-foreground',
          className
        )}
        {...props}
      />
    ),
    pre: ({ className, children, ...props }) => {
      const mermaidChart = getMermaidChartFromPre(children)
      if (mermaidChart !== null) {
        return <MermaidDiagram chart={mermaidChart} />
      }

      return (
        <pre
          className={cn(
            'mb-4 overflow-x-auto rounded-lg bg-foreground/5 p-4',
            'border border-notebook-divider font-mono',
            className
          )}
          {...props}
        >
          {children}
        </pre>
      )
    },
    table: ({ className, ...props }) => (
      <div className="mb-6 overflow-x-auto">
        <table
          className={cn(
            'w-full min-w-[20rem] border-collapse text-left text-sm text-foreground/90',
            className
          )}
          {...props}
        />
      </div>
    ),
    thead: ({ className, ...props }) => (
      <thead className={cn('border-b border-notebook-divider bg-foreground/5', className)} {...props} />
    ),
    tbody: ({ className, ...props }) => <tbody className={cn(className)} {...props} />,
    tr: ({ className, ...props }) => (
      <tr className={cn('border-b border-notebook-divider/60', className)} {...props} />
    ),
    th: ({ className, ...props }) => (
      <th
        className={cn('px-3 py-2 align-top font-semibold text-foreground', className)}
        {...props}
      />
    ),
    td: ({ className, ...props }) => (
      <td className={cn('px-3 py-2 align-top leading-relaxed', className)} {...props} />
    ),
    hr: ({ className, ...props }) => (
      <hr className={cn('pencil-divider my-8', className)} {...props} />
    ),
    img: ({ className, ...props }) => (
      <img className={cn('my-4 rounded-lg', className)} {...props} />
    ),
    ...components,
  } as MdxComponentsMap
}
