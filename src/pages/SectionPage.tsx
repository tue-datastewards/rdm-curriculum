import { useEffect } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ProgressBar } from '../components/ProgressBar'
import {
  SectionExtras,
  SectionHeading,
  SectionIntro,
  SectionOutcome,
  SectionPrintView,
  SectionView,
} from '../components/SectionView'
import { curriculum } from '../data/curriculum'
import {
  moduleNeighbours,
  publishedMilos,
  publishedModules,
  publishedPages,
} from '../data/derive'
import type { Milo, Module } from '../data/schema'
import { moduleNumber } from '../lib/labels'
import {
  moduleProgress,
  pageDone,
  progressActions,
  sectionStatus,
  useProgress,
} from '../lib/progress'
import { pageHref, sectionHref, sectionSlug, activityHref, sectionProgressSlugs, ACTIVITY_SLUG } from '../lib/sections'
import { useTitle } from '../lib/useTitle'
import { NotFoundPage } from './NotFoundPage'

export function SectionPage() {
  const { moduleId, sectionId } = useParams()
  const module = publishedModules(curriculum).find((item) => item.id === moduleId)
  const sections = module ? publishedMilos(module) : []
  const index = sections.findIndex((milo) => sectionSlug(milo.id) === sectionId)
  const milo = index >= 0 ? sections[index] : undefined

  if (!module || !milo) return <NotFoundPage />

  return (
    <SectionPageContent
      module={module}
      sections={sections}
      milo={milo}
      index={index}
    />
  )
}

function SectionPageContent({
  module,
  sections,
  milo,
  index,
}: {
  module: Module
  sections: Milo[]
  milo: Milo
  index: number
}) {
  const progress = useProgress()
  const pages = publishedPages(milo)
  const progressSlugs = sectionProgressSlugs(milo)
  const hasPageList = progressSlugs.length > 0
  const sectionId = sectionSlug(milo.id)
  const sectionIds = sections.map((item) => ({
    id: sectionSlug(item.id),
    pages: sectionProgressSlugs(item),
  }))
  const status = moduleProgress(progress, module.id, sectionIds)
  const pageStatus = sectionStatus(
    progress,
    module.id,
    sectionId,
    progressSlugs,
  )
  const activityDone = milo.activity
    ? pageDone(progress, module.id, sectionId, ACTIVITY_SLUG)
    : false
  const previous = index > 0 ? sections[index - 1] : undefined
  const next = index < sections.length - 1 ? sections[index + 1] : undefined
  const firstPage = pages[0]
  const { next: nextModule } = moduleNeighbours(curriculum, module.id)
  const nextModuleFirst = nextModule ? publishedMilos(nextModule)[0] : undefined

  useTitle(
    `${milo.learnerTitle || milo.statement} · Module ${moduleNumber(module.id)}`,
  )

  useEffect(() => {
    progressActions.visit(module.id, sectionId)
  }, [module.id, milo.id, sectionId])

  return (
    <div className="mx-auto max-w-6xl px-5 pb-16 sm:px-8">
      <div className="print-hide pt-6">
        <Link to="/modules" className="text-sm text-muted hover:text-brand">
          ← Modules
        </Link>
        <span aria-hidden="true" className="mx-2 text-rule">
          /
        </span>
        <Link
          to={`/modules/${module.id}`}
          className="text-sm text-muted hover:text-brand"
        >
          Module {moduleNumber(module.id)}
        </Link>
      </div>

      <div className="mt-2 grid gap-12 lg:grid-cols-[minmax(0,1fr)_15rem]">
        <div className="min-w-0">
          <details className="print-hide mb-6 border border-rule p-4 lg:hidden">
            <summary className="rdm-label cursor-pointer text-brand">
              All sections
            </summary>
            <ol className="mt-3 space-y-2 text-sm">
              {sections.map((item, sectionIndex) => {
                const itemStatus = sectionStatus(
                  progress,
                  module.id,
                  sectionSlug(item.id),
                  sectionProgressSlugs(item),
                )
                const current = item.id === milo.id
                return (
                  <li key={item.id}>
                    <Link
                      to={sectionHref(module.id, item.id)}
                      aria-current={current ? 'page' : undefined}
                      className={`flex gap-2 hover:text-brand ${
                        current ? 'font-bold text-brand' : 'text-muted'
                      }`}
                    >
                      <span className="font-mono text-xs">
                        {String(sectionIndex + 1).padStart(2, '0')}
                      </span>
                      <span>{item.learnerTitle || item.statement}</span>
                      {itemStatus.complete && (
                        <span className="ml-auto text-brand">✓</span>
                      )}
                    </Link>
                  </li>
                )
              })}
            </ol>
          </details>

          {hasPageList ? (
            <>
              <section className="print-hide border-t border-rule py-8">
                <SectionHeading
                  milo={milo}
                  index={index}
                  headingLevel={1}
                  showActions={false}
                />
                <SectionOutcome milo={milo} />
                <SectionIntro milo={milo} />

                <div className="mt-8 border border-rule">
                  <div className="flex items-baseline justify-between gap-4 border-b border-rule bg-wash px-5 py-3">
                    <p className="rdm-label text-brand">Pages</p>
                    <p className="text-xs text-muted">
                      {pageStatus.done} of {pageStatus.total} done
                    </p>
                  </div>
                  <ol className="divide-y divide-rule">
                    {pages.map((page, pageIndex) => {
                      const pageIsDone = pageDone(
                        progress,
                        module.id,
                        sectionId,
                        page.slug,
                      )
                      return (
                        <li key={page.slug}>
                          <Link
                            to={pageHref(module.id, milo.id, page.slug)}
                            className="group flex items-start gap-4 px-5 py-4 transition hover:bg-wash"
                          >
                            <span className="mt-0.5 font-mono text-xs font-bold text-brand">
                              {String(pageIndex + 1).padStart(2, '0')}
                            </span>
                            <span className="min-w-0 flex-1">
                              <span className="block text-base font-bold leading-snug text-ink group-hover:text-brand">
                                {page.title}
                              </span>
                              {page.summary && (
                                <span className="mt-1 block text-sm leading-relaxed text-muted">
                                  {page.summary}
                                </span>
                              )}
                            </span>
                            <span
                              className={`rdm-label mt-0.5 shrink-0 ${
                                pageIsDone ? 'text-brand' : 'text-muted'
                              }`}
                            >
                              {pageIsDone ? 'Done ✓' : 'Read →'}
                            </span>
                          </Link>
                        </li>
                      )
                    })}
                    {milo.activity && (
                      <li>
                        <Link
                          to={activityHref(module.id, milo.id)}
                          className="group flex items-start gap-4 px-5 py-4 transition hover:bg-wash"
                        >
                          <span className="mt-0.5 font-mono text-xs font-bold text-brand">
                            {String(pages.length + 1).padStart(2, '0')}
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block text-base font-bold leading-snug text-ink group-hover:text-brand">
                              {milo.activity.title || 'Activity'}
                            </span>
                            <span className="mt-1 block text-sm leading-relaxed text-muted">
                              Interactive matching activity
                            </span>
                          </span>
                          <span
                            className={`rdm-label mt-0.5 shrink-0 ${
                              activityDone ? 'text-brand' : 'text-muted'
                            }`}
                          >
                            {activityDone ? 'Done ✓' : 'Open →'}
                          </span>
                        </Link>
                      </li>
                    )}
                  </ol>
                </div>

                <SectionExtras
                  milo={milo}
                  showTask={!milo.activity}
                />
              </section>

              <div className="hidden print:block">
                <SectionPrintView milo={milo} index={index} />
              </div>
            </>
          ) : (
            <SectionView
              milo={milo}
              index={index}
              done={pageStatus.complete}
              onToggle={() =>
                progressActions.toggleSection(module.id, sectionId)
              }
              headingLevel={1}
              className="print-break border-t border-rule py-8"
            />
          )}

          <nav className="print-hide mt-4 grid gap-px border-t border-rule pt-8 sm:grid-cols-2">
            {previous ? (
              <Link
                to={sectionHref(module.id, previous.id)}
                className="border border-rule p-5 transition hover:border-brand hover:bg-wash"
              >
                <span className="rdm-label text-muted">Previous section</span>
                <span className="mt-2 block text-sm font-bold text-ink">
                  {previous.learnerTitle || previous.statement}
                </span>
              </Link>
            ) : (
              <Link
                to={`/modules/${module.id}`}
                className="border border-rule p-5 transition hover:border-brand hover:bg-wash"
              >
                <span className="rdm-label text-muted">Back to</span>
                <span className="mt-2 block text-sm font-bold text-ink">
                  Module {moduleNumber(module.id)} overview
                </span>
              </Link>
            )}

            {firstPage ? (
              <Link
                to={pageHref(module.id, milo.id, firstPage.slug)}
                className="border border-rule p-5 text-right transition hover:border-brand hover:bg-wash sm:col-start-2"
              >
                <span className="rdm-label text-muted">Next page</span>
                <span className="mt-2 block text-sm font-bold text-ink">
                  {firstPage.title}
                </span>
              </Link>
            ) : milo.activity ? (
              <Link
                to={activityHref(module.id, milo.id)}
                className="border border-rule p-5 text-right transition hover:border-brand hover:bg-wash sm:col-start-2"
              >
                <span className="rdm-label text-muted">Next</span>
                <span className="mt-2 block text-sm font-bold text-ink">
                  Activity: {milo.activity.title || 'Activity'}
                </span>
              </Link>
            ) : next ? (
              <Link
                to={sectionHref(module.id, next.id)}
                className="border border-rule p-5 text-right transition hover:border-brand hover:bg-wash sm:col-start-2"
              >
                <span className="rdm-label text-muted">Next section</span>
                <span className="mt-2 block text-sm font-bold text-ink">
                  {next.learnerTitle || next.statement}
                </span>
              </Link>
            ) : nextModule && nextModuleFirst ? (
              <Link
                to={sectionHref(nextModule.id, nextModuleFirst.id)}
                className="border border-rule p-5 text-right transition hover:border-brand hover:bg-wash sm:col-start-2"
              >
                <span className="rdm-label text-muted">Next module</span>
                <span className="mt-2 block text-sm font-bold text-ink">
                  {nextModule.title}
                </span>
              </Link>
            ) : (
              <Link
                to="/modules"
                className="border border-rule p-5 text-right transition hover:border-brand hover:bg-wash sm:col-start-2"
              >
                <span className="rdm-label text-muted">Done</span>
                <span className="mt-2 block text-sm font-bold text-ink">
                  All modules
                </span>
              </Link>
            )}
          </nav>
        </div>

        <aside className="print-hide hidden lg:block">
          <div className="sticky top-24">
            <Link
              to={`/modules/${module.id}`}
              className="rdm-label text-brand hover:underline"
            >
              Module {moduleNumber(module.id)}
            </Link>
            <p className="mt-1 text-sm font-bold leading-snug">{module.title}</p>

            <ol className="mt-5 space-y-1">
              {sections.map((item, sectionIndex) => {
                const itemStatus = sectionStatus(
                  progress,
                  module.id,
                  sectionSlug(item.id),
                  sectionProgressSlugs(item),
                )
                const current = item.id === milo.id
                return (
                  <li key={item.id}>
                    <Link
                      to={sectionHref(module.id, item.id)}
                      aria-current={current ? 'page' : undefined}
                      className={`flex gap-2 border-l-2 py-1 pl-3 text-sm transition ${
                        current
                          ? 'border-brand font-bold text-brand'
                          : 'border-rule text-muted hover:border-muted hover:text-ink'
                      }`}
                    >
                      <span className="font-mono text-[11px]">
                        {String(sectionIndex + 1).padStart(2, '0')}
                      </span>
                      <span className="min-w-0">
                        {item.learnerTitle || item.statement}
                      </span>
                      {itemStatus.complete && (
                        <span className="ml-auto text-brand">✓</span>
                      )}
                    </Link>
                  </li>
                )
              })}
            </ol>

            {hasPageList && (
              <div className="mt-5 border-t border-rule pt-4">
                <p className="rdm-label text-muted">In this section</p>
                <ol className="mt-3 space-y-1">
                  {pages.map((page, pageIndex) => {
                    const pageIsDone = pageDone(
                      progress,
                      module.id,
                      sectionId,
                      page.slug,
                    )
                    return (
                      <li key={page.slug}>
                        <Link
                          to={pageHref(module.id, milo.id, page.slug)}
                          className="flex gap-2 border-l-2 border-rule py-1 pl-3 text-sm text-muted transition hover:border-muted hover:text-ink"
                        >
                          <span className="font-mono text-[11px]">
                            {String(pageIndex + 1).padStart(2, '0')}
                          </span>
                          <span className="min-w-0">{page.title}</span>
                          {pageIsDone && (
                            <span className="ml-auto text-brand">✓</span>
                          )}
                        </Link>
                      </li>
                    )
                  })}
                  {milo.activity && (
                    <li>
                      <Link
                        to={activityHref(module.id, milo.id)}
                        className="flex gap-2 border-l-2 border-rule py-1 pl-3 text-sm text-muted transition hover:border-muted hover:text-ink"
                      >
                        <span className="font-mono text-[11px]">
                          {String(pages.length + 1).padStart(2, '0')}
                        </span>
                        <span className="min-w-0">
                          {milo.activity.title || 'Activity'}
                        </span>
                        {activityDone && (
                          <span className="ml-auto text-brand">✓</span>
                        )}
                      </Link>
                    </li>
                  )}
                </ol>
              </div>
            )}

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
