import { useEffect } from 'react'
import { Link, useParams } from 'react-router-dom'
import { MatchActivity } from '../components/MatchActivity'
import { ProgressBar } from '../components/ProgressBar'
import { SectionTask } from '../components/SectionView'
import { curriculum } from '../data/curriculum'
import {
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
import {
  ACTIVITY_SLUG,
  activityHref,
  pageHref,
  sectionHref,
  sectionProgressSlugs,
  sectionSlug,
} from '../lib/sections'
import { useTitle } from '../lib/useTitle'
import { NotFoundPage } from './NotFoundPage'

export function ActivityPage() {
  const { moduleId, sectionId } = useParams()
  const module = publishedModules(curriculum).find((item) => item.id === moduleId)
  const sections = module ? publishedMilos(module) : []
  const sectionIndex = sections.findIndex(
    (milo) => sectionSlug(milo.id) === sectionId,
  )
  const milo = sectionIndex >= 0 ? sections[sectionIndex] : undefined

  if (!module || !milo || !milo.activity) return <NotFoundPage />

  return (
    <ActivityPageContent
      module={module}
      sections={sections}
      milo={milo}
      sectionIndex={sectionIndex}
    />
  )
}

function ActivityPageContent({
  module,
  sections,
  milo,
  sectionIndex,
}: {
  module: Module
  sections: Milo[]
  milo: Milo
  sectionIndex: number
}) {
  const progress = useProgress()
  const sectionId = sectionSlug(milo.id)
  const pages = publishedPages(milo)
  const activity = milo.activity!
  const activityTitle = activity.title || 'Activity'
  const sectionIds = sections.map((item) => ({
    id: sectionSlug(item.id),
    pages: sectionProgressSlugs(item),
  }))
  const status = moduleProgress(progress, module.id, sectionIds)
  const pageStatus = sectionStatus(
    progress,
    module.id,
    sectionId,
    sectionProgressSlugs(milo),
  )
  const done = pageDone(progress, module.id, sectionId, ACTIVITY_SLUG)
  const lastPage = pages[pages.length - 1]

  useTitle(`${activityTitle} · ${milo.learnerTitle || milo.statement}`)

  useEffect(() => {
    progressActions.visit(module.id, sectionId, ACTIVITY_SLUG)
  }, [module.id, sectionId])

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
        <span aria-hidden="true" className="mx-2 text-rule">
          /
        </span>
        <Link
          to={sectionHref(module.id, milo.id)}
          className="text-sm text-muted hover:text-brand"
        >
          {milo.learnerTitle || milo.statement}
        </Link>
      </div>

      <div className="mt-2 grid gap-12 lg:grid-cols-[minmax(0,1fr)_15rem]">
        <div className="min-w-0">
          <details className="print-hide mb-6 border border-rule p-4 lg:hidden">
            <summary className="rdm-label cursor-pointer text-brand">
              All pages
            </summary>
            <ol className="mt-3 space-y-2 text-sm">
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
                      className="flex gap-2 text-muted hover:text-brand"
                    >
                      <span className="font-mono text-xs">
                        {String(pageIndex + 1).padStart(2, '0')}
                      </span>
                      <span>{page.title}</span>
                      {pageIsDone && (
                        <span className="ml-auto text-brand">✓</span>
                      )}
                    </Link>
                  </li>
                )
              })}
              <li>
                <Link
                  to={activityHref(module.id, milo.id)}
                  aria-current="page"
                  className="flex gap-2 font-bold text-brand"
                >
                  <span className="font-mono text-xs">
                    {String(pages.length + 1).padStart(2, '0')}
                  </span>
                  <span>{activityTitle}</span>
                  {done && <span className="ml-auto text-brand">✓</span>}
                </Link>
              </li>
            </ol>
          </details>

          <article className="border-t border-rule py-8">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="rdm-label text-muted">
                  Section {String(sectionIndex + 1).padStart(2, '0')} · Activity
                </p>
                <h1 className="rdm-title mt-2 max-w-4xl">{activityTitle}</h1>
              </div>
              <span
                className={`print-hide shrink-0 border px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.06em] ${
                  done
                    ? 'border-brand bg-brand text-paper'
                    : 'border-rule text-muted'
                }`}
              >
                {done ? 'Done ✓' : 'Play to complete'}
              </span>
            </div>

            <SectionTask milo={milo} />
            <MatchActivity
              activity={activity}
              onComplete={() =>
                progressActions.setPage(
                  module.id,
                  sectionId,
                  ACTIVITY_SLUG,
                  true,
                )
              }
            />
          </article>

          <nav className="print-hide mt-4 grid gap-px border-t border-rule pt-8 sm:grid-cols-2">
            {lastPage ? (
              <Link
                to={pageHref(module.id, milo.id, lastPage.slug)}
                className="border border-rule p-5 transition hover:border-brand hover:bg-wash"
              >
                <span className="rdm-label text-muted">Previous page</span>
                <span className="mt-2 block text-sm font-bold text-ink">
                  {lastPage.title}
                </span>
              </Link>
            ) : (
              <Link
                to={sectionHref(module.id, milo.id)}
                className="border border-rule p-5 transition hover:border-brand hover:bg-wash"
              >
                <span className="rdm-label text-muted">Back to</span>
                <span className="mt-2 block text-sm font-bold text-ink">
                  Section overview
                </span>
              </Link>
            )}

            <Link
              to={sectionHref(module.id, milo.id)}
              className="border border-rule p-5 text-right transition hover:border-brand hover:bg-wash sm:col-start-2"
            >
              <span className="rdm-label text-muted">Finish section</span>
              <span className="mt-2 block text-sm font-bold text-ink">
                Back to the section overview
              </span>
            </Link>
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
              {sections.map((item, index) => {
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
                        {String(index + 1).padStart(2, '0')}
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
                <li>
                  <Link
                    to={activityHref(module.id, milo.id)}
                    aria-current="page"
                    className="flex gap-2 border-l-2 border-brand py-1 pl-3 text-sm font-bold text-brand"
                  >
                    <span className="font-mono text-[11px]">
                      {String(pages.length + 1).padStart(2, '0')}
                    </span>
                    <span className="min-w-0">{activityTitle}</span>
                    {done && <span className="ml-auto text-brand">✓</span>}
                  </Link>
                </li>
              </ol>
            </div>

            <div className="mt-6 border-t border-rule pt-4">
              <ProgressBar
                percent={pageStatus.percent}
                label={`${pageStatus.done} of ${pageStatus.total} done in this section`}
              />
              <p className="mt-2 text-xs text-muted">
                {pageStatus.done} of {pageStatus.total} done in this section
              </p>
              <p className="mt-1 text-xs text-muted">
                {status.done} of {status.total} sections complete in this module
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
