import { useSyncExternalStore } from 'react'
import { pageKey, sectionKey } from './sections'

/**
 * Learner progress is stored locally, never on a server. The shape is versioned
 * so a future change can migrate or discard old progress safely.
 *
 * v2 keys sections by `${moduleId}/${sectionSlug}` (for example `M01/a`) and sub
 * pages by `${moduleId}/${sectionSlug}/${pageSlug}`. v1 used MILO ids and is
 * intentionally ignored.
 */
export type ProgressState = {
  sections: Record<string, boolean>
  pages: Record<string, boolean>
  modules: Record<string, string>
  /** `sectionId` and `pageSlug` are the slugs used in the URLs. */
  lastVisited?: { moduleId: string; sectionId?: string; pageSlug?: string }
}

export type SectionProgressInput = {
  id: string
  pages: string[]
}

const STORAGE_KEY = 'rdm-curriculum:progress:v2'
const EMPTY: ProgressState = { sections: {}, pages: {}, modules: {} }

let snapshot: ProgressState | undefined
const listeners = new Set<() => void>()

function read(): ProgressState {
  if (typeof window === 'undefined') return EMPTY
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return EMPTY
    const parsed = JSON.parse(raw) as Partial<ProgressState>
    return {
      sections: parsed.sections ?? {},
      pages: parsed.pages ?? {},
      modules: parsed.modules ?? {},
      lastVisited: parsed.lastVisited,
    }
  } catch {
    return EMPTY
  }
}

function getSnapshot(): ProgressState {
  snapshot ??= read()
  return snapshot
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener)

  const onStorage = (event: StorageEvent) => {
    if (event.key !== STORAGE_KEY) return
    snapshot = read()
    listener()
  }
  window.addEventListener('storage', onStorage)

  return () => {
    listeners.delete(listener)
    window.removeEventListener('storage', onStorage)
  }
}

function write(next: ProgressState): void {
  snapshot = next
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
  } catch {
    // Private mode or a full quota: the site still works, just without progress.
  }
  for (const listener of listeners) listener()
}

export function useProgress(): ProgressState {
  return useSyncExternalStore(subscribe, getSnapshot, getSnapshot)
}

export function sectionDone(
  state: ProgressState,
  moduleId: string,
  sectionId: string,
): boolean {
  return Boolean(state.sections[sectionKey(moduleId, sectionId)])
}

export function pageDone(
  state: ProgressState,
  moduleId: string,
  sectionId: string,
  pageSlug: string,
): boolean {
  return Boolean(state.pages[pageKey(moduleId, sectionId, pageSlug)])
}

export function sectionStatus(
  state: ProgressState,
  moduleId: string,
  sectionId: string,
  pageSlugs: string[],
): { done: number; total: number; percent: number; complete: boolean } {
  if (pageSlugs.length === 0) {
    const complete = sectionDone(state, moduleId, sectionId)
    return {
      done: complete ? 1 : 0,
      total: 1,
      percent: complete ? 100 : 0,
      complete,
    }
  }

  const done = pageSlugs.filter((slug) =>
    pageDone(state, moduleId, sectionId, slug),
  ).length
  const total = pageSlugs.length
  return {
    done,
    total,
    percent: total === 0 ? 0 : Math.round((done / total) * 100),
    complete: total > 0 && done === total,
  }
}

export const progressActions = {
  setSection(moduleId: string, sectionId: string, done: boolean): void {
    const state = getSnapshot()
    const sections = { ...state.sections }
    const key = sectionKey(moduleId, sectionId)
    if (done) sections[key] = true
    else delete sections[key]
    write({ ...state, sections })
  },

  toggleSection(moduleId: string, sectionId: string): void {
    const state = getSnapshot()
    progressActions.setSection(moduleId, sectionId, !sectionDone(state, moduleId, sectionId))
  },

  setPage(
    moduleId: string,
    sectionId: string,
    pageSlug: string,
    done: boolean,
  ): void {
    const state = getSnapshot()
    const pages = { ...state.pages }
    const key = pageKey(moduleId, sectionId, pageSlug)
    if (done) pages[key] = true
    else delete pages[key]
    write({ ...state, pages })
  },

  togglePage(moduleId: string, sectionId: string, pageSlug: string): void {
    const state = getSnapshot()
    progressActions.setPage(
      moduleId,
      sectionId,
      pageSlug,
      !pageDone(state, moduleId, sectionId, pageSlug),
    )
  },

  setModuleComplete(
    moduleId: string,
    sections: SectionProgressInput[],
    complete: boolean,
  ): void {
    const state = getSnapshot()
    const sectionFlags = { ...state.sections }
    const pageFlags = { ...state.pages }
    const modules = { ...state.modules }

    for (const section of sections) {
      const sectionProgressKey = sectionKey(moduleId, section.id)
      delete sectionFlags[sectionProgressKey]

      if (section.pages.length === 0) {
        if (complete) sectionFlags[sectionProgressKey] = true
        continue
      }

      for (const pageSlug of section.pages) {
        const key = pageKey(moduleId, section.id, pageSlug)
        if (complete) pageFlags[key] = true
        else delete pageFlags[key]
      }
    }

    if (complete) modules[moduleId] = new Date().toISOString()
    else delete modules[moduleId]

    write({
      sections: sectionFlags,
      pages: pageFlags,
      modules,
      lastVisited: state.lastVisited,
    })
  },

  visit(moduleId: string, sectionId?: string, pageSlug?: string): void {
    const state = getSnapshot()
    write({ ...state, lastVisited: { moduleId, sectionId, pageSlug } })
  },

  reset(): void {
    write({ sections: {}, pages: {}, modules: {} })
  },
}

export function moduleProgress(
  state: ProgressState,
  moduleId: string,
  sections: SectionProgressInput[],
): { done: number; total: number; percent: number; complete: boolean } {
  const done = sections.filter(
    (section) =>
      sectionStatus(state, moduleId, section.id, section.pages).complete,
  ).length
  const total = sections.length
  return {
    done,
    total,
    percent: total === 0 ? 0 : Math.round((done / total) * 100),
    complete: total > 0 && done === total,
  }
}
