import { ArrowUpRight, Check } from 'lucide-react'
import type { Milo } from '../data/schema'
import { publishedPages } from '../data/derive'
import { Markdown } from './Markdown'
import { MatchActivity } from './MatchActivity'
import { PageBlocks } from './PageBlocks'
import { PageSources } from './PageSources'

function Resources({ milo }: { milo: Milo }) {
  return (
    <div className="mt-8">
      <p className="rdm-label text-muted">Resources</p>
      <ul className="mt-3 space-y-2">
        {milo.resources.map((resource) => (
          <li key={resource.label} className="flex items-start gap-2.5 text-sm">
            <span aria-hidden="true" className="mt-2 h-1.5 w-1.5 shrink-0 bg-brand" />
            <span>
              {resource.url ? (
                <a
                  href={resource.url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 font-bold text-brand underline decoration-1 underline-offset-2 hover:text-brand-deep"
                >
                  {resource.label}
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              ) : (
                <span className="font-bold">{resource.label}</span>
              )}
              {resource.note && <span className="text-muted"> — {resource.note}</span>}
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}

export function SectionHeading({
  milo,
  index,
  done = false,
  onToggle,
  headingLevel = 2,
  showActions = true,
}: {
  milo: Milo
  index: number
  done?: boolean
  onToggle?: () => void
  headingLevel?: 1 | 2
  showActions?: boolean
}) {
  const title = milo.learnerTitle || milo.statement
  const Heading = headingLevel === 1 ? 'h1' : 'h2'
  const headingClass =
    headingLevel === 1
      ? 'rdm-title mt-2 max-w-4xl'
      : 'mt-2 text-2xl font-bold leading-tight tracking-tight sm:text-[1.75rem]'

  return (
    <div className="flex items-start justify-between gap-4">
      <div>
        <p className="rdm-label text-muted">
          Section {String(index + 1).padStart(2, '0')}
        </p>
        <Heading className={headingClass}>{title}</Heading>
      </div>
      {showActions && onToggle && (
        <button
          type="button"
          aria-pressed={done}
          onClick={onToggle}
          className={`print-hide inline-flex shrink-0 cursor-pointer items-center gap-1 border px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.06em] transition ${
            done
              ? 'border-brand bg-brand text-paper'
              : 'border-rule text-muted hover:border-brand hover:text-brand'
          }`}
        >
          {done ? (
            <>
              Done
              <Check className="h-3.5 w-3.5" aria-hidden="true" />
            </>
          ) : (
            'Mark done'
          )}
        </button>
      )}
    </div>
  )
}

export function SectionOutcome({ milo }: { milo: Milo }) {
  return (
    <p className="mt-4 max-w-2xl text-lg font-medium leading-relaxed text-brand">
      {milo.learnerStatement || milo.statement}
    </p>
  )
}

export function SectionIntro({ milo }: { milo: Milo }) {
  if (!milo.content.trim()) return null
  return (
    <div className="mt-6 max-w-2xl">
      <Markdown>{milo.content}</Markdown>
    </div>
  )
}

export function SectionTask({ milo }: { milo: Milo }) {
  if (!milo.teaching.learner.trim()) return null
  return (
    <div className="mt-8 max-w-2xl border-l-4 border-brand bg-wash p-5 sm:p-6">
      <p className="rdm-label text-brand">Your task</p>
      <div className="mt-2.5">
        <Markdown>{milo.teaching.learner}</Markdown>
      </div>
    </div>
  )
}

export function SectionResourcesAssessment({ milo }: { milo: Milo }) {
  return (
    <>
      {milo.resources.length > 0 && <Resources milo={milo} />}

      {milo.assessment.trim() && (
        <div className="mt-8 max-w-2xl border border-rule p-5 sm:p-6">
          <p className="rdm-label text-brand">Check your understanding</p>
          <div className="mt-2.5">
            <Markdown>{milo.assessment}</Markdown>
          </div>
        </div>
      )}
    </>
  )
}

export function SectionExtras({
  milo,
  showTask = true,
}: {
  milo: Milo
  showTask?: boolean
}) {
  return (
    <>
      {showTask && <SectionTask milo={milo} />}
      <SectionResourcesAssessment milo={milo} />
    </>
  )
}

export function SectionView({
  milo,
  index,
  done,
  onToggle,
  headingLevel = 2,
  showActions = true,
  className = 'print-break scroll-mt-28 border-t border-rule py-10',
}: {
  milo: Milo
  index: number
  done: boolean
  onToggle?: () => void
  headingLevel?: 1 | 2
  showActions?: boolean
  className?: string
}) {
  return (
    <section className={className}>
      <SectionHeading
        milo={milo}
        index={index}
        done={done}
        onToggle={onToggle}
        headingLevel={headingLevel}
        showActions={showActions}
      />
      <SectionOutcome milo={milo} />
      <SectionIntro milo={milo} />
      <SectionExtras milo={milo} />
    </section>
  )
}

/** Full printing layout, including every published page and the activity. */
export function SectionPrintView({
  milo,
  index,
}: {
  milo: Milo
  index: number
}) {
  const pages = publishedPages(milo)
  return (
    <section className="print-break border-t border-rule py-10">
      <SectionHeading milo={milo} index={index} showActions={false} />
      <SectionOutcome milo={milo} />
      <SectionIntro milo={milo} />
      {pages.map((page, pageIndex) => (
        <div key={page.slug} className="mt-8 max-w-2xl">
          <p className="rdm-label text-muted">
            Page {String(pageIndex + 1).padStart(2, '0')}
          </p>
          <h3 className="mt-1 text-xl font-bold leading-tight tracking-tight">
            {page.title}
          </h3>
          <div className="mt-3">
            <Markdown>{page.content}</Markdown>
          </div>
          <PageBlocks page={page} />
          <PageSources sources={page.sources} />
        </div>
      ))}
      <SectionTask milo={milo} />
      {milo.activity && (
        <div className="mt-8 max-w-4xl">
          <p className="rdm-label text-muted">Activity</p>
          <h3 className="mt-1 text-xl font-bold leading-tight tracking-tight">
            {milo.activity.title || 'Activity'}
          </h3>
          <MatchActivity activity={milo.activity} />
        </div>
      )}
      <SectionResourcesAssessment milo={milo} />
    </section>
  )
}
