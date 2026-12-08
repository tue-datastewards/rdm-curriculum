import { useEffect, useState } from 'react'
import { Check, ChevronRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { publishedPages } from '../data/derive'
import type { Milo, Module } from '../data/schema'
import { moduleNumber } from '../lib/labels'
import { pageDone, sectionStatus, useProgress } from '../lib/progress'
import {
  ACTIVITY_SLUG,
  activityHref,
  pageHref,
  sectionHref,
  sectionProgressSlugs,
  sectionSlug,
} from '../lib/sections'

export function SectionSidebar({
  module,
  sections,
  activeSectionId,
  activePageSlug,
  showPages = true,
}: {
  module: Module
  sections: Milo[]
  activeSectionId?: string
  activePageSlug?: string
  showPages?: boolean
}) {
  const progress = useProgress()
  const [expanded, setExpanded] = useState<Set<string>>(
    () => new Set(activeSectionId ? [activeSectionId] : []),
  )

  useEffect(() => {
    if (!activeSectionId) return
    setExpanded((current) => {
      if (current.has(activeSectionId)) return current
      const next = new Set(current)
      next.add(activeSectionId)
      return next
    })
  }, [activeSectionId])

  function toggle(sectionId: string): void {
    setExpanded((current) => {
      const next = new Set(current)
      if (next.has(sectionId)) next.delete(sectionId)
      else next.add(sectionId)
      return next
    })
  }

  return (
    <div>
      <Link
        to={`/modules/${module.id}`}
        className="rdm-label text-brand hover:underline"
      >
        Module {moduleNumber(module.id)}
      </Link>
      <p className="mt-1 text-sm font-bold leading-snug">{module.title}</p>

      <ol className="mt-5 space-y-1">
        {sections.map((milo, index) => {
          const sectionId = sectionSlug(milo.id)
          const itemStatus = sectionStatus(
            progress,
            module.id,
            sectionId,
            sectionProgressSlugs(milo),
          )
          const current = sectionId === activeSectionId
          const pages = publishedPages(milo)
          const canExpand = showPages && sectionProgressSlugs(milo).length > 0
          const open = canExpand && expanded.has(sectionId)

          return (
            <li key={milo.id}>
              <div
                className={`flex items-start border-l-2 transition ${
                  current
                    ? 'border-brand'
                    : 'border-rule hover:border-muted'
                }`}
              >
                {canExpand ? (
                  <button
                    type="button"
                    onClick={() => toggle(sectionId)}
                    aria-expanded={open}
                    aria-controls={`sidebar-pages-${sectionId}`}
                    aria-label={`${open ? 'Collapse' : 'Expand'} pages for ${
                      milo.learnerTitle || milo.statement
                    }`}
                    className="flex w-6 shrink-0 cursor-pointer justify-center py-1 text-muted transition hover:text-brand"
                  >
                    <ChevronRight
                      aria-hidden="true"
                      className={`h-3.5 w-3.5 transition-transform ${
                        open ? 'rotate-90' : ''
                      }`}
                    />
                  </button>
                ) : (
                  <span aria-hidden="true" className="w-6 shrink-0" />
                )}

                <Link
                  to={sectionHref(module.id, milo.id)}
                  aria-current={current && !activePageSlug ? 'page' : undefined}
                  className={`flex min-w-0 flex-1 gap-2 py-1 pr-2 text-sm transition ${
                    current
                      ? 'font-bold text-brand'
                      : 'text-muted hover:text-ink'
                  }`}
                >
                  <span className="font-mono text-[11px]">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <span className="min-w-0">
                    {milo.learnerTitle || milo.statement}
                  </span>
                  {itemStatus.complete && (
                    <>
                      <Check
                        className="ml-auto h-3.5 w-3.5 shrink-0 text-brand"
                        aria-hidden="true"
                      />
                      <span className="sr-only">Complete</span>
                    </>
                  )}
                </Link>
              </div>

              {open && (
                <ol
                  id={`sidebar-pages-${sectionId}`}
                  className="ml-3 mt-1 space-y-1 border-l border-rule pl-3"
                >
                  {pages.map((page, pageIndex) => {
                    const pageIsDone = pageDone(
                      progress,
                      module.id,
                      sectionId,
                      page.slug,
                    )
                    const currentPage = activePageSlug === page.slug
                    return (
                      <li key={page.slug}>
                        <Link
                          to={pageHref(module.id, milo.id, page.slug)}
                          aria-current={currentPage ? 'page' : undefined}
                          className={`flex gap-2 py-1 text-[0.8125rem] leading-snug transition ${
                            currentPage
                              ? 'font-bold text-brand'
                              : 'text-muted hover:text-ink'
                          }`}
                        >
                          <span className="font-mono text-[10px]">
                            {String(pageIndex + 1).padStart(2, '0')}
                          </span>
                          <span className="min-w-0">{page.title}</span>
                          {pageIsDone && (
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
                        aria-current={
                          activePageSlug === ACTIVITY_SLUG ? 'page' : undefined
                        }
                        className={`flex gap-2 py-1 text-[0.8125rem] leading-snug transition ${
                          activePageSlug === ACTIVITY_SLUG
                            ? 'font-bold text-brand'
                            : 'text-muted hover:text-ink'
                        }`}
                      >
                        <span className="font-mono text-[10px]">
                          {String(pages.length + 1).padStart(2, '0')}
                        </span>
                        <span className="min-w-0">
                          {milo.activity.title || 'Activity'}
                        </span>
                        {pageDone(
                          progress,
                          module.id,
                          sectionId,
                          ACTIVITY_SLUG,
                        ) && (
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
              )}
            </li>
          )
        })}
      </ol>
    </div>
  )
}
