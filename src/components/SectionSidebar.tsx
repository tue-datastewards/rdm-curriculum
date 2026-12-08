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

          return (
            <li key={milo.id}>
              <Link
                to={sectionHref(module.id, milo.id)}
                aria-current={current && !activePageSlug ? 'page' : undefined}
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
                  {milo.learnerTitle || milo.statement}
                </span>
                {itemStatus.complete && (
                  <span className="ml-auto text-brand">✓</span>
                )}
              </Link>

              {showPages && current && sectionProgressSlugs(milo).length > 0 && (
                <ol className="ml-3 mt-1 space-y-1 border-l border-rule pl-3">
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
                        ) && <span className="ml-auto text-brand">✓</span>}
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
