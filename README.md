# TU/e RDM Curriculum

A public, self-paced course site for researchers and PhD candidates, built around
the TU/e Research Data Management curriculum. The same YAML data also powers a
staff alignment view, so what learners read and what the curriculum team reviews
cannot drift apart.

The design system is the **“This is RDM”** brand kit from the TU/e Data Stewards
Team, used under its CC BY-NC-SA 4.0 licence. See [`ATTRIBUTION.md`](ATTRIBUTION.md)
and [`LICENSES.md`](LICENSES.md).

The repository is public. That includes the internal editorial notes in `data/`;
see [Visibility](#visibility).

## Licence

This project uses separate licences for code and content. No single licence
covers the whole repository.

| Material | Licence |
| --- | --- |
| Site code | [MIT](LICENSE) |
| Course content and documentation | [CC BY 4.0](LICENSE-CONTENT.md) |
| Brand kit tokens and assets | CC BY-NC-SA 4.0 |
| TU/e logo, Freepik cover artwork, Avenir Next | Separate terms; excluded from the open licences |

### Code — MIT

The site code (React/TypeScript, scripts and build configuration) is licensed
under the [MIT License](LICENSE). You may use, copy, modify, merge, publish,
distribute, sublicense and sell the code, provided the copyright notice and
permission notice are retained.

Copyright © 2026 Eindhoven University of Technology.

### Content — CC BY 4.0

Course content in `data/`, the site copy and the documentation are licensed
under [Creative Commons Attribution 4.0 International](LICENSE-CONTENT.md).
You may share and adapt the material, including commercially, provided you:

- give appropriate credit;
- link to the licence;
- indicate whether changes were made.

Suggested attribution:

> “TU/e RDM Curriculum” © 2026 Eindhoven University of Technology (TU/e Data
> Stewards Team), licensed CC BY 4.0. Source:
> <https://github.com/tue-datastewards/rdm-curriculum>. Changes indicated.

### Excluded material

The MIT and CC BY 4.0 licences do not cover:

- the brand kit tokens and assets, which remain CC BY-NC-SA 4.0;
- the TU/e logo and favicon, which are trademarks;
- the Freepik-derived cover wallpaper, which follows Freepik's terms;
- Avenir Next, which is commercial and not distributed.

See [`LICENSES.md`](LICENSES.md) for the full scope and third-party notices.

## Views

| Route | Audience | Content |
|---|---|---|
| `/` | Learners | Course promise, outcomes, module list, resume |
| `/modules` | Learners | Published modules only |
| `/modules/:id` | Learners | Module overview: summary, progress, section list |
| `/modules/:id/:section` | Learners | Section overview: intro, page list, task, resources, self-check |
| `/modules/:id/:section/:page` | Learners | One sub page with its own checkmark |
| `/modules/:id/:section/activity` | Learners | Generated activity page with its own checkmark |
| `/about` | Learners | Audience, progress, booklet, credits |
| `/curriculum` | Staff | Alignment matrix, content status, coverage, CSV export |
| `/curriculum/cilos/:id` | Staff | Every MILO addressing a course outcome, published or not |
| `/curriculum/guide` | Staff | Editing instructions for the curriculum team |

Learner views show **published content only**, use learner titles and statements
where editors provided them, and never show teacher activities, internal notes or
editorial status. The staff view is unlinked from the learner navigation and
marked `noindex`, but it is publicly reachable.

## Quick start

```bash
npm install        # Node 26+
npm run dev        # http://localhost:5173
npm run check      # validate data (errors block, warnings print)
npm run build      # validate + typecheck + static build into dist/
npm run preview    # preview the production build
```

## Data model

The YAML files in [`data/`](data) are the single source of truth.

```yaml
# data/course.yml
title: TU/e RDM Curriculum
tagline: Learn to manage research data well   # homepage H1
audience: For researchers and PhD candidates at TU/e
duration: About 45 minutes · self-paced
contact: ""
version: "2026-2027"
description: Research data is the evidence behind your work. …

# data/modules/M01.yml
id: M01
title: Introduction to Research Data Management and Data Management Plan
summary: One or two sentences for cards and the module header.
description: Longer description (staff).
duration: 45 min
level: introductory            # introductory | intermediate | advanced
learningPath: core             # core | elective | all
prerequisites: Any experience in academic research …
published: true                # controls learner visibility
milos:
  - id: M01.A
    statement: Official outcome statement, used in accreditation and the staff view.
    learnerTitle: Why data management matters
    learnerStatement: Explain how a data management plan helps you …
    phase: in-session
    status: complete           # complete | migrated | draft
    published: true            # controls learner visibility
    cilos: [C1, C2, C5]        # the only place the association is stored
    content: |
      Section introduction. For a section without sub pages, this is the full content.
    pages:                     # optional sub pages
      - slug: what-counts-as-data
        title: What counts as data
        summary: One line for the section overview.
        published: true
        content: |
          Markdown is supported.
        blocks:                # optional page blocks, rendered in order
          - type: chain
            label: Data collection process
            steps:
              - label: Something in the world
                note: The concept you want to find out about.
              - label: Which is recorded
                note: You measure it.
              - label: Has a representation
                note: The measurement becomes data.
          - type: weather-app
            title: Find data
            instructions: Tap the parts of the weather app that are data.
            points:
              - id: temperature
                label: Temperature
                value: 9 °C
                area: hero            # header | hero | details | chrome
                isData: true
                representation: number # number | text | symbol | date-time
                emphasis: true
                explanation: The temperature is a number with a unit.
          - type: quiz
            title: Test your knowledge
            questions:
              - prompt: Build the chain for the weather app.
                fields:
                  - label: Concept
                    options:
                      - text: Temperature in Eindhoven
                        correct: true
                        feedback: Yes. This is what you want to find out about.
                      - text: A thermometer
                        feedback: That is the measurement.
                  - label: Measure
                    options:
                      - text: A thermometer
                        correct: true
                        feedback: Yes. It records the temperature.
                      - text: A number in °C
                        feedback: That is the data.
                  - label: Data
                    options:
                      - text: A number in °C
                        correct: true
                        feedback: Yes. The measurement produces this number.
                      - text: Temperature in Eindhoven
                        feedback: That is the concept.
                explanation: Concept → measure → data.
        sources:
          - label: Understanding Metadata: Unit 1.1
            url: https://…
            note: Conceptual inspiration for this page.
    teaching:
      teacher: Internal facilitator notes (never shown to learners).
      learner: Shown as “Your task”.
    resources:
      - label: Netherlands Code of Conduct for Research Integrity
        url: https://www.knaw.nl/…
    assessment: |
      Shown as “Check your understanding”.
    activity:                  # optional matching game
      title: Match the problem to the practice
      rounds:
        - title: Plan and document
          pairs:
            - problem: Your project arrives undocumented.
              solution: Write an inventory and ask for a handover.
              explanation: Full feedback shown after checking.
    notes: Internal editorial note (never shown to learners).
```

Course outcomes live in `data/cilos/C1.yml` … `C5.yml`, so the editor can use a
real relation picker rather than typed IDs.

### Publishing rules

- `published: false` on a module hides it from the course, search and progress.
- `published: false` on a MILO hides that section from learners and search.
- `published: false` on a page hides that sub page under a published section.
- A MILO `activity` automatically gets its own page at `.../activity`; the slug
  `activity` is reserved for it.
- Drafts remain visible in `/curriculum`, so gaps stay reviewable.
- Validation (`npm run check`) enforces:
  - unique IDs, CILO references that exist, MILO IDs matching their module;
  - published modules need a summary, a duration and at least one published MILO;
  - published MILOs need content;
  - unique page slugs within a section, reserved page slugs, and published pages
    need content or at least one block;
  - weather-app blocks have unique point ids, at least one data point, and a
    representation and feedback for every data point;
  - quiz fields have exactly one correct option, unique options and feedback;
  - chain blocks have two to five steps with unique labels;
  - video blocks have a title and an http(s) embed URL; video checkpoints have
    increasing timestamps, unique options, exactly one best answer, and
    feedback and an explanation;
  - warnings for empty components, unlinked MILOs, uncovered CILOs, and
    resources without links.

Warnings do not block deployment; errors do.

### Markdown

`content`, `pages[].content`, `teaching.teacher`, `teaching.learner` and
`assessment` are rendered as Markdown. Bullets (`- `), bold, links and inline
code are supported. The styling uses the brand kit's square bullets and purple
links.

## Learner features

- **Progress** — section, page and activity checkmarks and module completion are
  stored in `localStorage` (`rdm-curriculum:progress:v2`), keyed by module and
  section slug (`M01/a`), page slug (`M01/a/what-counts-as-data`) or activity
  (`M01/a/activity`). No account, no server, no tracking. A section with sub
  pages or an activity is complete when all its published pages and its
  activity are checked. “Continue where you left off” uses the last visited
  module, section and page; progress can be reset on `/about`.
- **Matching activity** — a MILO can include a card-matching game authored in
  YAML. Learners drag a practice onto a problem, or tap a practice and then a
  problem. Answers are checked with per-pair feedback. The activity gets its
  own page, and completing every round checks it off.
- **Page blocks**: a sub page can include text, an embedded video, a chain
  diagram, a clickable weather-app wireframe and a dropdown quiz, all authored
  in YAML. Video players scale to the content width and show their title as a
  caption. A video can add timed multiple-choice checkpoints through the
  PeerTube embed API: the player pauses at each timestamp, shows the question
  in a card below the player with per-option feedback, and marks the page done
  once every checkpoint has been answered. A **Continue without answering**
  action skips the current checkpoint for the visit without completing it; it
  stays pending on the marker rail and can be reopened by clicking its marker.
  Interactive answer options are
  shuffled per visit while correctness follows the authored best answer. A marker rail below the video shows
  checkpoint positions and answered state and can jump to a checkpoint; the
  video remains freely navigable while a question is open, and navigating to
  another unanswered checkpoint switches the question card. A collapsed list of
  all checkpoint questions is always available below the player, and opens
  automatically if the API is unavailable. Chain
  diagrams render as responsive step cards; the weather app asks learners to find
  the data points among interface elements; the quiz asks learners to build each
  chain from Concept, Measure and Data dropdowns, with per-field feedback, and
  checks the page when every question is correct. Blocks render in order after
  the page content and are included in printouts.
- **Page sources**: a sub page can list page-specific citations. They render in a
  small footer below the page content and are included in printouts.
- **Search** — a build-time index over published modules, sections, pages and
  activities, opened with the header button or `/`. Results respect published
  flags.
- **Print / PDF** — a sub page prints just that page. The section overview
  prints the whole section, including every sub page and the activity, and the
  module overview prints the whole module.

## Brand system

`src/styles/rdm-tokens.css` is a copy of the kit's `tokens/tokens.css`; the
Tailwind theme maps those variables with `@theme inline`. Print and screen share
the same colour, type and spacing tokens.

Assets in `public/brand/` are copied from the kit at **v1.0.0** by:

```bash
BRANDKIT_PATH=~/dev/tue-rdm-brandkit npm run vendor:brand
```

The script copies the purple/white TU/e wordmarks, the stacked mark (favicon),
the booklet QR, and a recoloured four-row wallpaper tile for the hero. The
wallpaper is the only modified asset: its fill was changed from `#6E4061` to
`#4A133C` for use on the purple band.

Interface icons come from [Lucide](https://lucide.dev) through the
`lucide-react` dependency, under the ISC licence. The brand kit's line icons are
not used as UI controls.

Brand assets are excluded from the MIT and CC BY 4.0 licences; see
[`LICENSES.md`](LICENSES.md) for their terms and [`ATTRIBUTION.md`](ATTRIBUTION.md)
for attribution. Avenir Next is commercial and not distributed; the site uses it
when installed and falls back to Avenir/Helvetica Neue/Arial.

## Editing content

Editors use [Pages CMS](https://app.pagescms.org) with their GitHub account; the
repository's [`.pages.yml`](.pages.yml) defines the forms. Saving commits to
`main`, which triggers the Pages deployment.

Setup, once per project:

1. Add editors as collaborators with **write** access to the repository.
2. Sign in at <https://app.pagescms.org> with GitHub; install the Pages CMS GitHub
   App for this repository when prompted.
3. Open the repository and confirm the **Course**, **Course outcomes** and
   **Modules** sections appear.
4. Add the remaining editors; each signs in with their own GitHub account.

`EDITING.md` is the one-page guide for non-technical editors. The same guide is
rendered in the staff view at `/curriculum/guide`, next to the alignment matrix.

## Deployment

The site is a static build deployed with GitHub Actions:

1. Create a public repository and push this project to `main`.
2. In **Settings → Pages**, set **Source** to **Deploy from a branch**, branch
   `gh-pages`, folder `/ (root)`. If the organisation's default workflow
   permissions are read-only, allow read and write under
   **Settings → Actions → General → Workflow permissions**.
3. The workflow in `.github/workflows/deploy.yml` builds the site and pushes
   `dist/` to `gh-pages` on every push to `main`.
4. The site is published at `https://<owner>.github.io/<repo>/`.

`BASE_PATH` is derived from the repository name. Override it in the workflow if:

- the site is an `<owner>.github.io` user/organization site, or
- a custom domain serves the site from the root (`BASE_PATH: /`).

`scripts/postbuild.mjs` writes `404.html` for client-side routes and `.nojekyll`
so GitHub Pages does not run Jekyll over the build.

### Pull request previews

`.github/workflows/preview.yml` builds each pull request and publishes it to
`https://<owner>.github.io/<repo>/pr-preview/pr-<number>/`, leaving one sticky
comment on the PR with the link. New pushes update the preview; closing the PR
deletes it. The build runs the same validation and type-check as a release, so
invalid data fails the preview check instead of publishing.

Previews are public and include the staff views and draft modules. They are
marked `noindex`, but that is not access control. GitHub Pages only serves
`404.html` from the site root, so refreshing a deep link inside a preview
redirects to that preview's home page rather than the production site. Previews
for pull requests from forks are not supported.

## Visibility

The repository is public, and the published site is public. Two consequences:

- `/curriculum` is reachable by anyone who knows the URL. It is `noindex` and
  unlinked, but it is not access-controlled.
- The internal editorial notes in `data/` are readable in the repository. Remove
  or relocate anything that should not be public **before** the first push; git
  history is not removed by deleting files later.

## Project structure

```
LICENSE                    MIT licence for the site code
LICENSE-CONTENT.md         CC BY 4.0 licence for course content and docs
LICENSES.md                licence scope and third-party notices
data/                      curriculum YAML (single source of truth)
public/brand/              vendored brand assets
public/robots.txt          public crawler policy
scripts/check.ts           validation CLI
scripts/vendor-brand.mjs   copies tokens/assets from the brand kit
src/components/            layout, search, activity UI, progress
src/pages/                 learner views
src/staff/                 alignment matrix and CILO detail
src/data/                  schema, loader, derived learner/staff views
src/lib/                   progress store, search index, helpers
src/styles/                brand tokens
```

## Deliberate decisions

- **Static site, no backend.** Content is YAML in git: reviewable, portable and
  archivable. Progress is the only state, and it stays in the browser.
- **Official and learner wording are separate fields.** Accreditation statements
  stay intact; learners get readable headings without editing the outcomes.
- **Publish flags, not status badges.** “Draft” and “published” are different
  questions; learners only ever see the latter.
- **Single JS bundle.** Deploys replace hashed chunks, so lazy routes could 404
  for a reader with an open tab.
- **Staff views live in the same build** so there is no second deployment or data
  copy to keep in sync.

## Roadmap

- Add modules M02–M05; M06 is imported as a reviewable draft and needs an
  editorial pass before it is published.
- Optional Word importer/exporter for the instructional design templates.
- Optional cohort feedback at the end of a module (no accounts needed).
