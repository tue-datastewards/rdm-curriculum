# Repository guide

## Stack and commands

- Node 26+; npm with `package-lock.json`; Vite 8, React 19, TypeScript 7, Tailwind 4. Static site, no backend.
- `npm run dev` — local site at `/`
- `npm run check` — validate YAML content; errors fail, warnings do not (some warnings are pre-existing)
- `npm run typecheck` — `tsc --noEmit`
- `npm run build` — full gate: `check` → typecheck → Vite build → `scripts/postbuild.mjs`
- `npm run preview` — serve the production build
- There is no test suite or lint/format script. Verify with `check`, `typecheck`, `build`, and a browser pass over the affected routes.

## Content model

- `data/` YAML is the source of truth. `src/data/schema.ts` is the contract and validation.
- `.pages.yml` defines the Pages CMS forms. When adding or renaming schema fields, update `.pages.yml`; update `EDITING.md` and `README.md` when editor-facing behaviour changes.
- Learner visibility is controlled by `published` on the module, MILO and page. Use the `published*` helpers in `src/data/derive.ts`; learner views must never render `teaching.teacher`, `notes`, editorial status or phase.
- A MILO activity becomes a generated page at `/modules/:id/:section/activity`; `activity` is a reserved page slug.
- Video blocks support optional timed `checkpoints`; quiz blocks use `questions` — don't mix the two fields. Checkpoints require a PeerTube embed URL and are validated by the schema/check script.
- The repository and staff views are public. `/curriculum` is unlinked and `noindex` but not access-controlled, and internal notes in `data/` are readable in git.

## Architecture

- Learner pages: `src/pages/`; staff views: `src/staff/`; shared UI: `src/components/`; schema/derived views: `src/data/`; progress/search/section helpers: `src/lib/`.
- Learner routes are module overview → section overview → sub page/activity. Staff views live in the same build. All authored Markdown goes through `src/components/Markdown.tsx` (external links open in a new tab).
- Interactive video checkpoints live in `src/components/VideoBlock.tsx`; `src/lib/peertube.ts` is a small hand-rolled PeerTube embed API client (postMessage, `api=1`) with no SDK dependency. Keep the fallback/print question list working when editing it.
- Progress is browser-only `localStorage` under `rdm-curriculum:progress:v2`, keyed by `M01/a`, `M01/a/<page>` and `M01/a/activity`. A section with pages or an activity completes when all of them are checked; otherwise it keeps a manual section check.
- Navigation and completion logic is shared through `src/lib/progress.ts` and `src/lib/sections.ts`. Staff counts and learner progress should derive from those helpers rather than duplicating keys.

## Build and deployment gotchas

- Keep the single JS bundle. Do not add lazy routes or dynamic imports: deploys remove old hashed chunks, so an open tab could 404.
- `npm run build` writes `dist/`, plus `404.html` and `.nojekyll` via `scripts/postbuild.mjs`. Deep links on GitHub Pages depend on that fallback.
- `BASE_PATH` is set by GitHub Actions; dev always serves `/`. Main deploys to `gh-pages` via `.github/workflows/deploy.yml`; PR previews deploy under `/pr-preview/pr-<n>/` via `.github/workflows/preview.yml` (removed on close), and `PREVIEW=1` adds `noindex`.
- `dist/` is generated and gitignored.
- `data/modules/M06.yml` is an imported draft; do not publish it without editorial review.

## Conventions

- Use Conventional Commits, for example `feat(navigation): ...` or `fix(module): ...`.
- Keep authored copy and outcomes in YAML, not components.
- Styling is Tailwind 4 with brand tokens in `src/styles/rdm-tokens.css` mapped in `src/index.css`; reuse the existing `.btn`, `.rdm-*` classes and theme colors (`brand`, `ink`, `muted`, `paper`, `rule`, `wash`, `success`, `danger`) rather than ad-hoc styles.
- Brand assets are vendored from the brand kit with `BRANDKIT_PATH=... npm run vendor:brand`; avoid editing them ad hoc. Licensing differs by material: code MIT, content CC BY 4.0, brand assets separately licensed.
