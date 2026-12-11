import { ArrowUpRight } from 'lucide-react'
import type { Resource } from '../data/schema'

export function PageSources({ sources }: { sources: Resource[] }) {
  if (sources.length === 0) return null

  return (
    <footer className="mt-10 border-t border-rule pt-5">
      <p className="rdm-label text-muted">Sources</p>
      <ul className="mt-2 max-w-2xl space-y-2.5 text-sm">
        {sources.map((source, index) => (
          <li
            key={`${source.label}-${index}`}
            className="flex items-start gap-2.5"
          >
            <span
              aria-hidden="true"
              className="mt-2 h-1.5 w-1.5 shrink-0 bg-brand"
            />
            <span>
              {source.url ? (
                <a
                  href={source.url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 font-bold text-brand underline decoration-1 underline-offset-2 hover:text-brand-deep"
                >
                  {source.label}
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              ) : (
                <span className="font-bold">{source.label}</span>
              )}
              {source.note && (
                <span className="mt-0.5 block leading-relaxed text-muted">
                  {source.note}
                </span>
              )}
            </span>
          </li>
        ))}
      </ul>
    </footer>
  )
}
