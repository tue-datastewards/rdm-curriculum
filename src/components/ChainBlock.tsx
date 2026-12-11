import { useId } from 'react'
import { ArrowDown, ArrowRight } from 'lucide-react'
import type { ChainBlock as ChainBlockData } from '../data/schema'

export function ChainBlock({ block }: { block: ChainBlockData }) {
  const labelId = useId()

  return (
    <figure className="mt-6 max-w-3xl" aria-labelledby={labelId}>
      <figcaption id={labelId} className="sr-only">
        {block.label}
      </figcaption>

      <ol className="flex flex-col gap-4 sm:flex-row sm:gap-8">
        {block.steps.map((step, index) => (
          <li
            key={index}
            className="relative flex-1 border border-rule bg-paper p-4"
          >
            <span className="inline-flex h-6 w-6 items-center justify-center bg-brand text-[11px] font-bold tracking-[0.04em] text-paper">
              {String(index + 1).padStart(2, '0')}
            </span>
            <p className="mt-2 text-base font-bold leading-snug">{step.label}</p>
            {step.note && (
              <p className="mt-1 text-sm leading-relaxed text-muted">
                {step.note}
              </p>
            )}

            {index < block.steps.length - 1 && (
              <>
                <span
                  className="absolute -right-6 top-1/2 hidden -translate-y-1/2 sm:block"
                  aria-hidden="true"
                >
                  <ArrowRight className="h-4 w-4 text-brand" />
                </span>
                <span
                  className="absolute -bottom-4 left-1/2 -translate-x-1/2 sm:hidden"
                  aria-hidden="true"
                >
                  <ArrowDown className="h-4 w-4 text-brand" />
                </span>
              </>
            )}
          </li>
        ))}
      </ol>
    </figure>
  )
}
