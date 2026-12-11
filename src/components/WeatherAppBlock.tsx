import { useId, useState } from 'react'
import type { CSSProperties, ReactNode } from 'react'
import { Check, Info, RotateCcw } from 'lucide-react'
import type {
  WeatherAppBlock as WeatherAppBlockData,
  WeatherPoint,
} from '../data/schema'
import { representationLabel } from '../lib/blocks'
import { cn } from '../lib/cn'

/**
 * Light-theme design tokens from the open-source KNMI app, used only inside the
 * weather-app wireframe. The course UI around the mock keeps the TU/e tokens.
 *
 * Source: KNMI-OSS/KNMI-App, EUPL-1.2, android ui/theme/Color.kt and Theme.kt.
 * The medium-clouded day gradient is used because the example shows light rain.
 */
const knmiStyle = {
  '--knmi-action': '#0169DF',
  '--knmi-text': '#003066',
  '--knmi-secondary': '#476485',
  '--knmi-outline': '#DEE5ED',
  '--knmi-surface': '#FFFFFF',
  backgroundImage: 'linear-gradient(180deg, #BAD9EC 0%, #80A5C9 100%)',
} as CSSProperties

function Point({
  point,
  revealed,
  open,
  onClick,
  className,
  children,
}: {
  point: WeatherPoint
  revealed: boolean
  open: boolean
  onClick: () => void
  className?: string
  children?: ReactNode
}) {
  return (
    <button
      type="button"
      aria-pressed={revealed}
      aria-label={`${point.label}: ${point.value}${revealed ? ', revealed' : ''}`}
      onClick={onClick}
      className={cn(
        'cursor-pointer border text-left transition',
        revealed
          ? point.isData
            ? 'border-success'
            : 'border-[var(--knmi-outline)]'
          : 'border-transparent',
        open && 'ring-2 ring-[var(--knmi-action)]',
        className,
      )}
    >
      {children ?? point.value}
    </button>
  )
}

export function WeatherAppBlock({ block }: { block: WeatherAppBlockData }) {
  const headingId = useId()
  const [revealed, setRevealed] = useState<Set<string>>(() => new Set())
  const [openId, setOpenId] = useState<string | null>(null)
  const [message, setMessage] = useState('')

  const dataPoints = block.points.filter((point) => point.isData)
  const found = dataPoints.filter((point) => revealed.has(point.id))
  const openPoint = block.points.find((point) => point.id === openId)
  const complete = dataPoints.length > 0 && found.length === dataPoints.length

  function pointsIn(area: WeatherPoint['area']): WeatherPoint[] {
    return block.points.filter((point) => point.area === area)
  }

  function reveal(point: WeatherPoint): void {
    setRevealed((current) => new Set(current).add(point.id))
    setOpenId(point.id)
    setMessage(
      point.isData
        ? `Data: ${point.label}. ${point.value}. ${
            point.representation
              ? `Representation: ${representationLabel[point.representation]}. `
              : ''
          }${point.explanation}`
        : `Interface, not data: ${point.label}. ${point.explanation}`,
    )
  }

  function reset(): void {
    setRevealed(new Set())
    setOpenId(null)
    setMessage('Weather app reset.')
  }

  const headerPoints = pointsIn('header')
  const heroPoints = pointsIn('hero')
  const detailPoints = pointsIn('details')
  const chromePoints = pointsIn('chrome')

  return (
    <section className="mt-8 max-w-3xl" aria-labelledby={headingId}>
      <div className="border border-rule">
        <header className="border-b border-rule bg-wash p-5 sm:p-6">
          <p className="rdm-label text-brand">Interactive</p>
          <h3
            id={headingId}
            className="mt-2 text-xl font-bold leading-tight tracking-tight"
          >
            {block.title}
          </h3>
          {block.instructions && (
            <p className="mt-2 text-sm leading-relaxed text-muted">
              {block.instructions}
            </p>
          )}
        </header>

        <div className="p-5 sm:p-6">
          <div className="print-hide">
            <div className="mx-auto max-w-xs">
              <div
                className="overflow-hidden rounded-[12px] border border-[var(--knmi-outline)] shadow-sm"
                style={knmiStyle}
                role="group"
                aria-label="Weather app wireframe"
              >
                <div className="flex items-center justify-between px-4 pb-1 pt-2 text-[10px] font-bold text-[var(--knmi-text)]">
                  <span>9:41</span>
                  <span className="flex items-end gap-0.5 opacity-60" aria-hidden="true">
                    <span className="h-1 w-0.5 bg-[var(--knmi-text)]" />
                    <span className="h-1.5 w-0.5 bg-[var(--knmi-text)]" />
                    <span className="h-2 w-0.5 bg-[var(--knmi-text)]" />
                  </span>
                </div>

                {headerPoints.length > 0 && (
                  <div className="flex items-start justify-between gap-3 px-4 pt-1">
                    {headerPoints.map((point) => (
                      <Point
                        key={point.id}
                        point={point}
                        revealed={revealed.has(point.id)}
                        open={openId === point.id}
                        onClick={() => reveal(point)}
                        className="px-2 py-1 text-sm font-bold text-[var(--knmi-text)] hover:bg-white/30"
                      >
                        <span className="flex items-center gap-1.5">
                          {point.value}
                          {revealed.has(point.id) &&
                            (point.isData ? (
                              <Check
                                className="h-3.5 w-3.5 text-success"
                                aria-hidden="true"
                              />
                            ) : (
                              <Info
                                className="h-3.5 w-3.5 text-[var(--knmi-secondary)]"
                                aria-hidden="true"
                              />
                            ))}
                        </span>
                      </Point>
                    ))}
                  </div>
                )}

                {heroPoints.length > 0 && (
                  <div className="flex flex-col items-start gap-1 px-4 pb-4 pt-1">
                    {heroPoints.map((point) => (
                      <Point
                        key={point.id}
                        point={point}
                        revealed={revealed.has(point.id)}
                        open={openId === point.id}
                        onClick={() => reveal(point)}
                        className={cn(
                          'px-2 py-1 text-[var(--knmi-text)] hover:bg-white/30',
                          point.emphasis
                            ? 'text-4xl font-bold leading-none sm:text-5xl'
                            : 'text-base font-medium',
                        )}
                      >
                        <span className="flex items-center gap-2">
                          {point.value}
                          {revealed.has(point.id) &&
                            (point.isData ? (
                              <Check
                                className="h-4 w-4 text-success"
                                aria-hidden="true"
                              />
                            ) : (
                              <Info
                                className="h-4 w-4 text-[var(--knmi-secondary)]"
                                aria-hidden="true"
                              />
                            ))}
                        </span>
                      </Point>
                    ))}
                  </div>
                )}

                {detailPoints.length > 0 && (
                  <div className="grid grid-cols-2 gap-2 px-3 pb-3">
                    {detailPoints.map((point) => (
                      <Point
                        key={point.id}
                        point={point}
                        revealed={revealed.has(point.id)}
                        open={openId === point.id}
                        onClick={() => reveal(point)}
                        className="rounded-[12px] bg-[var(--knmi-surface)] px-3 py-3 text-[var(--knmi-text)] shadow-sm hover:ring-1 hover:ring-[var(--knmi-action)]"
                      >
                        <span className="rdm-label block text-[var(--knmi-secondary)]">
                          {point.label}
                        </span>
                        <span className="mt-1 flex items-center gap-1.5 text-sm font-bold">
                          {point.value}
                          {revealed.has(point.id) &&
                            (point.isData ? (
                              <Check
                                className="h-3.5 w-3.5 text-success"
                                aria-hidden="true"
                              />
                            ) : (
                              <Info
                                className="h-3.5 w-3.5 text-[var(--knmi-secondary)]"
                                aria-hidden="true"
                              />
                            ))}
                        </span>
                      </Point>
                    ))}
                  </div>
                )}

                {chromePoints.length > 0 && (
                  <div className="flex flex-wrap gap-2 border-t border-[var(--knmi-outline)] bg-[var(--knmi-surface)] px-3 py-2">
                    {chromePoints.map((point) => (
                      <Point
                        key={point.id}
                        point={point}
                        revealed={revealed.has(point.id)}
                        open={openId === point.id}
                        onClick={() => reveal(point)}
                        className="px-2 py-1 text-xs font-bold text-[var(--knmi-action)] hover:bg-white/70"
                      >
                        <span className="flex items-center gap-1.5">
                          {point.value}
                          {revealed.has(point.id) &&
                            (point.isData ? (
                              <Check
                                className="h-3.5 w-3.5 text-success"
                                aria-hidden="true"
                              />
                            ) : (
                              <Info
                                className="h-3.5 w-3.5 text-[var(--knmi-secondary)]"
                                aria-hidden="true"
                              />
                            ))}
                        </span>
                      </Point>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {openPoint && (
              <div
                className={cn(
                  'mt-4 border p-4',
                  openPoint.isData ? 'border-success bg-paper' : 'border-rule bg-wash',
                )}
              >
                <p
                  className={cn(
                    'flex items-center gap-1.5 text-sm font-bold',
                    openPoint.isData ? 'text-success' : 'text-muted',
                  )}
                >
                  {openPoint.isData ? (
                    <Check className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Info className="h-4 w-4" aria-hidden="true" />
                  )}
                  {openPoint.isData
                    ? `Data: ${openPoint.label}`
                    : `Interface, not data: ${openPoint.label}`}
                </p>
                <p className="mt-1 text-base font-medium">{openPoint.value}</p>
                {openPoint.isData && openPoint.representation && (
                  <p className="mt-1 text-sm">
                    <span className="font-bold">Representation:</span>{' '}
                    {representationLabel[openPoint.representation]}
                  </p>
                )}
                {openPoint.explanation && (
                  <p className="mt-2 max-w-prose text-sm leading-relaxed text-muted">
                    {openPoint.explanation}
                  </p>
                )}
              </div>
            )}

            <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-rule pt-4">
              <p className="text-sm">
                <span className="font-bold">{found.length}</span> of{' '}
                {dataPoints.length} data points found.
              </p>
              {complete ? (
                <p className="text-sm font-bold text-success">
                  You found every data point.
                </p>
              ) : (
                <p className="text-xs text-muted">
                  Keep looking. Interface elements are not data.
                </p>
              )}
              <button
                type="button"
                onClick={reset}
                className="ml-auto inline-flex cursor-pointer items-center gap-1 text-[11px] font-bold uppercase tracking-[0.06em] text-muted underline decoration-1 underline-offset-2 hover:text-brand"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                Start over
              </button>
            </div>

            {complete && block.completion && (
              <div className="mt-4 border border-brand bg-wash p-4">
                <p className="rdm-label text-brand">All data points found</p>
                <p className="mt-2 max-w-prose text-sm leading-relaxed">
                  {block.completion}
                </p>
              </div>
            )}
          </div>

          <div className="hidden print:block">
            <ul className="mt-3 space-y-1.5 text-sm">
              {block.points.map((point) => (
                <li key={point.id}>
                  <span className="font-bold">{point.label}:</span> {point.value}
                  {point.isData
                    ? ` (data${
                        point.representation
                          ? `, ${representationLabel[point.representation]}`
                          : ''
                      })`
                    : ' (interface, not data)'}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      <p className="sr-only" role="status" aria-live="polite">
        {message}
      </p>
      <p className="hidden text-sm text-muted print:block">
        This weather app is interactive. Open the page online to find the data points.
      </p>
    </section>
  )
}
