import { useEffect } from 'react'
import { Link, Navigate, useLocation, useParams } from 'react-router-dom'
import { ProgressBar } from '../components/ProgressBar'
import { SectionPrintView } from '../components/SectionView'
import { SectionSidebar } from '../components/SectionSidebar'
import { curriculum } from '../data/curriculum'
import {
  moduleNeighbours,
  publishedMilos,
  publishedModules,
  publishedPages,
} from '../data/derive'
import { levelLabel, moduleNumber, pathLabel } from '../lib/labels'
import {
  moduleProgress,
  progressActions,
  sectionStatus,
  useProgress,
} from '../lib/progress'
import {
  activityHref,
  pageHref,
  sectionHref,
  sectionProgressSlugs,
  sectionSlug,
} from '../lib/sections'
import { useTitle } from '../lib/useTitle'
import { NotFoundPage } from './NotFoundPage'

export function ModulePage() {
  const { moduleId } = useParams()
  const { hash } = useLocation()
  const progress = useProgress()

  const module = publishedModules(curriculum).find((item) => item.id === moduleId)
  useTitle(module?.title ?? 'Module not found')

  useEffect(() => {
    if (!module) return
    progressActions.visit(module.id)
  }, [module?.id])

  if (!module) return <NotFoundPage />

  const sections = publishedMilos(module)
  const sectionIds = sections.map((milo) => ({
    id: sectionSlug(milo.id),
    pages: sectionProgressSlugs(milo),
  }))
  const status = moduleProgress(progress, module.id, sectionIds)
  const { previous, next } = moduleNeighbours(curriculum, module.id)

  const firstSection = sections[0]
  const firstPage = firstSection ? publishedPages(firstSection)[0] : undefined
  const startHref = firstSection
    ? firstPage
      ? pageHref(module.id, firstSection.id, firstPage.slug)
      : firstSection.activity
        ? activityHref(module.id, firstSection.id)
        : sectionHref(module.id, firstSection.id)
    : '/modules'

  // Old section links used `#M01.A`; send them to the standalone page.
  const legacySection = hash
    ? sections.find(
        (milo) =>
          milo.id === hash.slice(1) || sectionSlug(milo.id) === hash.slice(1),
      )
    : undefined
  if (legacySection) {
    return <Navigate to={sectionHref(module.id, legacySection.id)} replace />
  }

  return (
    <div>
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <div className="print-hide pt-6">
          <Link to="/modules" className="text-sm text-muted hover:text-brand">
            ← Modules
          </Link>
        </div>

        <header className="mt-5 border-b border-rule pb-8">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <span className="rdm-label text-brand">Module {moduleNumber(module.id)}</span>
            <span className="rdm-label text-muted">{pathLabel[module.learningPath]}</span>
            <span className="rdm-label text-muted">{levelLabel[module.level]}</span>
            <span className="rdm-label text-muted">{module.duration}</span>
          </div>

          <h1 className="rdm-title mt-4 max-w-4xl">{module.title}</h1>
          <p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted">
            {module.summary}
          </p>

          <div className="mt-6 max-w-sm">
            <div className="flex items-baseline justify-between gap-4">
              <span className="rdm-label text-muted">Your progress</span>
              <span className="text-xs text-muted">
                {status.done} of {status.total} sections
              </span>
            </div>
            <ProgressBar
              className="mt-2"
              percent={status.percent}
              label={`${status.done} of ${status.total} sections complete`}
            />
          </div>
        </header>
      </div>

      <div className="mx-auto mt-6 grid max-w-6xl gap-12 px-5 pb-16 sm:px-8 lg:grid-cols-[minmax(0,1fr)_15rem]">
        <div className="min-w-0">
          <section className="print-hide border border-rule">
            <div className="border-b border-rule bg-wash px-6 py-5 sm:px-8">
              <h2 className="rdm-label text-brand">What you&rsquo;ll learn</h2>
            </div>
            <ol className="divide-y divide-rule">
              {sections.map((milo, sectionIndex) => {
                const progressSlugs = sectionProgressSlugs(milo)
                const itemStatus = sectionStatus(
                  progress,
                  module.id,
                  sectionSlug(milo.id),
                  progressSlugs,
                )
                const label = itemStatus.complete
                  ? 'Done ✓'
                  : progressSlugs.length > 0
                    ? `${itemStatus.done} of ${itemStatus.total} done`
                    : 'Read →'
                return (
                  <li key={milo.id}>
                    <Link
                      to={sectionHref(module.id, milo.id)}
                      className="group flex items-start gap-4 px-6 py-5 transition hover:bg-wash sm:px-8"
                    >
                      <span className="mt-1 font-mono text-xs font-bold text-brand">
                        {String(sectionIndex + 1).padStart(2, '0')}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-base font-bold leading-snug text-ink group-hover:text-brand">
                          {milo.learnerTitle || milo.statement}
                        </span>
                        <span className="mt-1 block text-sm leading-relaxed text-muted">
                          {milo.learnerStatement || milo.statement}
                        </span>
                      </span>
                      <span
                        className={`rdm-label mt-1 shrink-0 ${
                          itemStatus.complete ? 'text-brand' : 'text-muted'
                        }`}
                      >
                        {label}
                      </span>
                    </Link>
                  </li>
                )
              })}
            </ol>
          </section>

          <div className="print-hide mt-6 flex flex-wrap gap-3 lg:hidden">
            <button
              type="button"
              onClick={() =>
                progressActions.setModuleComplete(
                  module.id,
                  sectionIds,
                  !status.complete,
                )
              }
              className={`btn ${status.complete ? 'btn-primary' : 'btn-outline'}`}
            >
              {status.complete ? 'Reopen module' : 'Mark module complete'}
            </button>
            <button type="button" onClick={() => window.print()} className="btn btn-outline">
              Print or save as PDF
            </button>
          </div>

          <div className="hidden print:block">
            {sections.map((milo, sectionIndex) => (
              <SectionPrintView
                key={milo.id}
                milo={milo}
                index={sectionIndex}
              />
            ))}
          </div>

          {sections.length > 0 && (
            <div className="print-hide mt-8 flex justify-end">
              <Link to={startHref} className="btn btn-primary">
                Start learning <span aria-hidden="true">→</span>
              </Link>
            </div>
          )}

          <nav className="print-hide mt-4 grid gap-px border-t border-rule pt-8 sm:grid-cols-2">
            {previous ? (
              <Link
                to={`/modules/${previous.id}`}
                className="border border-rule p-5 transition hover:border-brand hover:bg-wash"
              >
                <span className="rdm-label text-muted">
                  <span aria-hidden="true">←</span> Previous
                </span>
                <span className="mt-2 block text-sm font-bold text-ink">
                  {previous.title}
                </span>
              </Link>
            ) : (
              <span />
            )}
            {next ? (
              <Link
                to={`/modules/${next.id}`}
                className="border border-rule p-5 text-right transition hover:border-brand hover:bg-wash sm:col-start-2"
              >
                <span className="rdm-label text-muted">
                  Next <span aria-hidden="true">→</span>
                </span>
                <span className="mt-2 block text-sm font-bold text-ink">{next.title}</span>
              </Link>
            ) : (
              <span />
            )}
          </nav>
        </div>

        <aside className="print-hide hidden lg:block">
          <div className="sticky top-24">
            <SectionSidebar
              module={module}
              sections={sections}
              showPages={false}
            />

            <div className="mt-6 border-t border-rule pt-4">
              <ProgressBar
                percent={status.percent}
                label={`${status.done} of ${status.total} sections complete`}
              />
              <p className="mt-2 text-xs text-muted">
                {status.done} of {status.total} sections complete
              </p>
              <button
                type="button"
                onClick={() =>
                  progressActions.setModuleComplete(
                    module.id,
                    sectionIds,
                    !status.complete,
                  )
                }
                className={`btn mt-4 w-full ${
                  status.complete
                    ? 'border border-brand bg-brand text-paper hover:bg-brand-deep'
                    : 'btn-outline'
                }`}
              >
                {status.complete ? 'Reopen module' : 'Mark module complete'}
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="mt-2 w-full border border-rule px-3 py-2 text-xs font-bold uppercase tracking-[0.06em] text-muted transition hover:border-brand hover:text-brand"
              >
                Print or save as PDF
              </button>
            </div>
          </div>
        </aside>
      </div>
    </div>
  )
}
