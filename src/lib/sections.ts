/**
 * Section URLs and progress keys.
 *
 * MILO ids are stable (`M01.A`), but the learner-facing URL uses only the
 * suffix so a section reads as `/modules/M01/a`.
 */

/** URL segment for a section: M01.A → a. */
export function sectionSlug(miloId: string): string {
  const parts = miloId.split('.')
  return (parts[parts.length - 1] || miloId).toLowerCase()
}

/** Path for a section from its module id and slug. */
export function sectionPath(moduleId: string, sectionId: string): string {
  return `/modules/${moduleId}/${sectionId}`
}

/** Path for a section from its module and MILO ids. */
export function sectionHref(moduleId: string, miloId: string): string {
  return sectionPath(moduleId, sectionSlug(miloId))
}

/** Path for a sub page from a module, section slug and page slug. */
export function pagePath(
  moduleId: string,
  sectionId: string,
  pageSlug: string,
): string {
  return `/modules/${moduleId}/${sectionId}/${pageSlug}`
}

/** Path for a sub page from a module and MILO ids. */
export function pageHref(
  moduleId: string,
  miloId: string,
  pageSlug: string,
): string {
  return pagePath(moduleId, sectionSlug(miloId), pageSlug)
}

/**
 * Progress key for a section. It is module-scoped because the slug alone (`a`)
 * repeats across modules, but it stays independent of the site's base path.
 */
export function sectionKey(moduleId: string, sectionId: string): string {
  return `${moduleId}/${sectionId}`
}

/** Progress key for a sub page: M01/a/what-counts-as-data. */
export function pageKey(
  moduleId: string,
  sectionId: string,
  pageSlug: string,
): string {
  return `${sectionKey(moduleId, sectionId)}/${pageSlug}`
}
