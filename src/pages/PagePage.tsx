import { useEffect } from 'react'
import { ArrowLeft, ArrowRight, Check, ChevronRight } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import { Markdown } from '../components/Markdown'
import { PageBlocks } from '../components/PageBlocks'
import { PageSources } from '../components/PageSources'
import { ProgressBar } from '../components/ProgressBar'
import { SectionSidebar } from '../components/SectionSidebar'
import { curriculum } from '../data/curriculum'
import {
  moduleNeighbours,
  publishedMilos,
  publishedModules,
  publishedPages,
} from '../data/derive'
import type { Milo, MiloPage, Module } from '../data/schema'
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

export function PagePage() {
  const { moduleId, sectionId, pageSlug } = useParams()
  const module = publishedModules(curriculum).find((item) => item.id === moduleId)
  const sections = module ? publishedMilos(module) : []
  const sectionIndex = sections.findIndex(
    (milo) => sectionSlug(milo.id) === sectionId,
  )
  const milo = sectionIndex >= 0 ? sections[sectionIndex] : undefined
  const pages = milo ? publishedPages(milo) : []
  const pageIndex = pages.findIndex((page) => page.slug === pageSlug)
  const page = pageIndex >= 0 ? pages[pageIndex] : undefined

  if (!module || !milo || !page) return <NotFoundPage />

  return (
    <PagePageContent
      module={module}
      sections={sections}
      milo={milo}
      sectionIndex={sectionIndex}
      pages={pages}
      page={page}
      pageIndex={pageIndex}
    />
  )
}

function PagePageContent({
  module,
  sections,
  milo,
  sectionIndex,
  pages,
  page,
  pageIndex,
}: {
  module: Module
  sections: Milo[]
  milo: Milo
  sectionIndex: number
  pages: MiloPage[]
  page: MiloPage
  pageIndex: number
}) {
  const progress = useProgress()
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
    sectionProgressSlugs(milo),
  )
  const done = pageDone(progress, module.id, sectionId, page.slug)
  const activityDone = milo.activity
    ? pageDone(progress, module.id, sectionId, ACTIVITY_SLUG)
    : false
  const previous = pageIndex > 0 ? pages[pageIndex - 1] : undefined
  const next = pageIndex < pages.length - 1 ? pages[pageIndex + 1] : undefined
  const nextSection = sections[sectionIndex + 1]
  const { next: nextModule } = moduleNeighbours(curriculum, module.id)

  useTitle(`${page.title} · ${milo.learnerTitle || milo.statement}`)

  useEffect(() => {
    progressActions.visit(module.id, sectionId, page.slug)
  }, [module.id, sectionId, page.slug])

  return (
    <div className="mx-auto max-w-6xl px-5 pb-16 sm:px-8">
      <div className="print-hide pt-6">
        <Link
          to="/modules"
          className="inline-flex items-center gap-1 text-sm text-muted hover:text-brand"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Modules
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
          <details className="group print-hide mb-6 border border-rule p-4 lg:hidden">
            <summary className="rdm-label flex cursor-pointer list-none items-center gap-1 text-brand [&::-webkit-details-marker]:hidden">
              <ChevronRight
                className="h-3.5 w-3.5 transition-transform group-open:rotate-90"
                aria-hidden="true"
              />
              All pages
            </summary>
            <ol className="mt-3 space-y-2 text-sm">
              {pages.map((item, index) => {
                const itemDone = pageDone(
                  progress,
                  module.id,
                  sectionId,
                  item.slug,
                )
                const current = item.slug === page.slug
                return (
                  <li key={item.slug}>
                    <Link
                      to={pageHref(module.id, milo.id, item.slug)}
                      aria-current={current ? 'page' : undefined}
                      className={`flex gap-2 hover:text-brand ${
                        current ? 'font-bold text-brand' : 'text-muted'
                      }`}
                    >
                      <span className="font-mono text-xs">
                        {String(index + 1).padStart(2, '0')}
                      </span>
                      <span>{item.title}</span>
                      {itemDone && (
                        <>
                          <Check
                            className="ml-auto h-3.5 w-3.5 shrink-0 text-brand"
                            aria-hidden="true"
                          />
                          <span className="sr-only">Complete</span>
                        </>
                      )}
                    </Link>
                  </li>
                )
              })}
              {milo.activity && (
                <li>
                  <Link
                    to={activityHref(module.id, milo.id)}
                    className="flex gap-2 text-muted hover:text-brand"
                  >
                    <span className="font-mono text-xs">
                      {String(pages.length + 1).padStart(2, '0')}
                    </span>
                    <span>{milo.activity.title || 'Activity'}</span>
                    {activityDone && (
                      <>
                        <Check
                          className="ml-auto h-3.5 w-3.5 shrink-0 text-brand"
                          aria-hidden="true"
                        />
                        <span className="sr-only">Complete</span>
                      </>
                    )}
                  </Link>
                </li>
              )}
            </ol>
          </details>

          <article className="border-t border-rule py-8">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="rdm-label text-muted">
                  Section {String(sectionIndex + 1).padStart(2, '0')} · Page{' '}
                  {String(pageIndex + 1).padStart(2, '0')} of{' '}
                  {String(pages.length).padStart(2, '0')}
                </p>
                <h1 className="rdm-title mt-2 max-w-4xl">{page.title}</h1>
              </div>
              <button
                type="button"
                aria-pressed={done}
                onClick={() =>
                  progressActions.togglePage(
                    module.id,
                    sectionId,
                    page.slug,
                  )
                }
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
            </div>

            {page.content.trim() && (
              <div className="mt-6 max-w-2xl">
                <Markdown>{page.content}</Markdown>
              </div>
            )}

            <PageBlocks
              page={page}
              onQuizComplete={() =>
                progressActions.setPage(
                  module.id,
                  sectionId,
                  page.slug,
                  true,
                )
              }
            />
            <PageSources sources={page.sources} />
          </article>

          <nav className="print-hide mt-4 grid gap-px border-t border-rule pt-8 sm:grid-cols-2">
            {previous ? (
              <Link
                to={pageHref(module.id, milo.id, previous.slug)}
                className="border border-rule p-5 transition hover:border-brand hover:bg-wash"
              >
                <span className="rdm-label inline-flex items-center gap-1 text-muted">
                  <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  Previous page
                </span>
                <span className="mt-2 block text-sm font-bold text-ink">
                  {previous.title}
                </span>
              </Link>
            ) : (
              <Link
                to={sectionHref(module.id, milo.id)}
                className="border border-rule p-5 transition hover:border-brand hover:bg-wash"
              >
                <span className="rdm-label inline-flex items-center gap-1 text-muted">
                  <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  Back to
                </span>
                <span className="mt-2 block text-sm font-bold text-ink">
                  Section overview
                </span>
              </Link>
            )}

            {next ? (
              <Link
                to={pageHref(module.id, milo.id, next.slug)}
                className="border border-rule p-5 text-right transition hover:border-brand hover:bg-wash sm:col-start-2"
              >
                <span className="rdm-label inline-flex items-center gap-1 text-muted">
                  Next page
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
                <span className="mt-2 block text-sm font-bold text-ink">
                  {next.title}
                </span>
              </Link>
            ) : milo.activity ? (
              <Link
                to={activityHref(module.id, milo.id)}
                className="border border-rule p-5 text-right transition hover:border-brand hover:bg-wash sm:col-start-2"
              >
                <span className="rdm-label inline-flex items-center gap-1 text-muted">
                  Next
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
                <span className="mt-2 block text-sm font-bold text-ink">
                  Activity: {milo.activity.title || 'Activity'}
                </span>
              </Link>
            ) : nextSection ? (
              <Link
                to={sectionHref(module.id, nextSection.id)}
                className="border border-rule p-5 text-right transition hover:border-brand hover:bg-wash sm:col-start-2"
              >
                <span className="rdm-label inline-flex items-center gap-1 text-muted">
                  Next section
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
                <span className="mt-2 block text-sm font-bold text-ink">
                  {nextSection.learnerTitle || nextSection.statement}
                </span>
              </Link>
            ) : nextModule ? (
              <Link
                to={`/modules/${nextModule.id}`}
                className="border border-rule p-5 text-right transition hover:border-brand hover:bg-wash sm:col-start-2"
              >
                <span className="rdm-label inline-flex items-center gap-1 text-muted">
                  Next module
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
                <span className="mt-2 block text-sm font-bold text-ink">
                  {nextModule.title}
                </span>
              </Link>
            ) : (
              <Link
                to="/modules"
                className="border border-rule p-5 text-right transition hover:border-brand hover:bg-wash sm:col-start-2"
              >
                <span className="rdm-label inline-flex items-center gap-1 text-muted">
                  Done
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
                <span className="mt-2 block text-sm font-bold text-ink">
                  All modules
                </span>
              </Link>
            )}
          </nav>
        </div>

        <aside className="print-hide hidden lg:block">
          <div className="sticky top-24">
            <SectionSidebar
              module={module}
              sections={sections}
              activeSectionId={sectionId}
              activePageSlug={page.slug}
            />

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
