# Editing the RDM curriculum

This guide is for curriculum editors. You do not need to install anything or use
git. You edit through a web form, and the public course site rebuilds
automatically.

## Sign in

1. Go to <https://app.pagescms.org>.
2. Choose **Sign in with GitHub** (create a free GitHub account if you do not
   have one).
3. The first time, install the Pages CMS GitHub App for this repository when
   prompted.
4. Ask the maintainer for **write** access to the repository, and accept the
   invitation.

You will see three sections: **Course**, **Course outcomes (CILOs)** and
**Modules**. Saving commits your change to `main`; the site updates in about a
minute.

## What the pieces mean

| Piece | Meaning |
|---|---|
| **CILO** | A course intended learning outcome: what a researcher can do after the whole curriculum. There are five, `C1`–`C5`. |
| **MILO** | A module intended learning outcome: what one module contributes. IDs look like `M01.A`. |
| **Link** | Each MILO ticks one or more CILOs. This is the association shown in the staff matrix. |
| **Components** | Content, teaching-learning strategies, resources, assessment. |

## The two kinds of text

Every MILO has:

- an **official outcome statement** used in the alignment matrix and
  accreditation documents;
- an optional **learner section title** and **learner outcome statement**, which
  is what students actually read.

Keep the official statement precise and stable. Write the learner version in the
second person (“you”), for example:

> Official: Explain the purpose and benefits of a Data Management Plan throughout
> the research data lifecycle.
>
> Learner title: Why data management matters
> Learner statement: Explain how a data management plan helps you before, during
> and after your project.

If the learner fields are empty, the learner page falls back to the official text.

## Editing a module

1. Open **Modules** and choose a module.
2. Edit **Learner summary**, **Duration**, **Level** and **Learning path**.
3. Leave **Published to learners** off while the module is unfinished.
4. Expand **Module intended learning outcomes (MILOs)**.
5. Open a MILO and fill in:
   - **Official outcome statement** (required)
   - **Learner section title** and **Learner outcome statement**
   - **Section introduction** — Markdown shown above the sub page list; for a
     section without sub pages this is the full content
   - **Sub pages** — optional pages within the section; see below
   - **Teaching → Learner's activity** — shown as “Your task”; moves to the
     activity page when a matching activity exists
   - **Matching activity** — optional card game with its own page; see below
   - **Resources** — labels and, where possible, URLs
   - **Assessment** — shown as “Check your understanding”
   - **Course outcomes addressed** — tick at least one
   - **Published to learners** — only when the section is ready
6. Press **Save**.

### Sub pages

A section can be split into sub pages. The section page then shows the
introduction and a list of pages; learners open each page separately.

For each sub page, fill in:

- **URL slug** — lowercase words separated by hyphens, such as
  `what-counts-as-data`. The page URL becomes
  `/modules/M01/a/what-counts-as-data`.
- **Page title**
- **Summary** — optional one-line description shown in the section page list
- **Page content** — Markdown
- **Page blocks**: optional text, video, chain, weather app or quiz; see below
- **Page sources**: optional citations shown at the bottom of the page
- **Published to learners** — only when the page is ready

A section with sub pages is complete when every published page is checked. If
the section also has a matching activity, the activity must be completed too.
Its own “Mark done” button is replaced by page progress. Sections without sub
pages or an activity keep the manual section checkmark.

The slug `activity` is reserved for the generated activity page, so do not use
it for a content page.

### Page blocks

A sub page can carry page blocks below its content. Blocks render in the order
you add them under **Page blocks**, so you can put text between two visual or
interactive sections.

- **Text**: a Markdown block, for example the explanation between a weather app
  and a quiz.
- **Video**: an embedded video player. Paste the embed URL from the platform's
  iframe `src` into **Video URL** — do not paste the full iframe HTML. **Title**
  is shown as a caption and used as the player's accessible title. A video can
  also have timed **Video checkpoints**: at each **Time (seconds)** the video
  pauses and shows a multiple-choice question in a card below the player; a
  marker rail under the video shows where checkpoints fall and lets learners
  jump to them. The video controls stay usable while a question is open, and
  the card remains until the learner continues; jumping to or crossing another
  unanswered checkpoint switches the card to that question. Add a **Question**, two to five
  **Answer options** with exactly one marked **Best answer**, option
  **Feedback** for each option, and an **Explanation**. Put checkpoints in
  increasing time order. Checkpoints need a PeerTube embed URL; with other
  providers the video plays without pausing and the questions are listed below
  it. A collapsed “Questions in this video” list is always available below the
  player and opens automatically if the player API is unavailable. Learners can
  choose an answer, check it, and retry or continue, or use **Continue without
  answering** to skip a checkpoint for the visit; skipped checkpoints stay
  pending and do not count toward completion. Answering every checkpoint marks
  the page done. Answered checkpoints are kept only for the current visit.
  Interactive answer options are shuffled for each visit; the static list and
  print view keep the authored order. A checkpoint placed at the video's
  duration appears when playback ends, and continuing after it does not replay
  the video.
- **Chain**: a sequence of two to five steps, such as
  something in the world → recorded → representation. Give the diagram an
  **Accessible label**, then add a **Step label** and optional **Note** for each
  step.
- **Weather app**: a clickable wireframe. Add one **point** for each visible
  part of the app. Set **Area** to header, hero, details or interface chrome.
  Switch **Counts as data** off for interface elements such as search or tabs.
  Every data point needs a **Representation** (number, text, symbol or
  date/time) and **Feedback**. Use **Large text** for the temperature and
  weather symbol.
- **Quiz**: add one or more questions. Each question has two to four dropdown
  fields, such as Concept, Measure and Data. Give each field a label, two to four
  options, and exactly one correct option. **Feedback** is shown for each field
  after checking; the **Explanation** is shown once every field is correct.

The weather app is complete when the learner has found every data point. The
quiz checks the page automatically once every question is correct. Learners can
start either interaction over without losing the page checkmark.

Blocks are included in the printed section and module PDFs; interaction blocks
appear there as static lists of points and questions, and chain diagrams print as
step cards.

### Page sources

Use **Page sources** for page-specific credits, such as the publication that
inspired an activity. Sources appear at the bottom of the page and in the printed
section and module. Use the section-level **Resources** for material that applies
to the whole section.

### Matching activities

A matching activity is a set of rounds. Each round shows problem cards and a
shuffled tray of practice cards; learners match one practice to each problem.
Add pairs under **Matching activity → Rounds**.

An activity automatically gets its own page at
`/modules/M01/a/activity`, after the content pages. “Your task” moves there with
it, and completing all rounds checks off the activity. A section with an
activity is not complete until the activity is done.

- Keep the **problem** and **practice** cards to one short sentence.
- Use the **explanation** for the full reasoning; it appears after checking.
- Two to six pairs per round works best on a phone.
- Every pair needs an explanation, and no two problems or practices in one round
  may be identical.
- Completing all rounds checks off the activity page and counts toward section
  completion.

### What learners do not see

- Teaching → Teacher's activity
- Internal notes
- Editorial status (complete / migrated / draft)
- Phase (preparatory / in-session)
- Anything with **Published to learners** switched off

Empty blocks are hidden automatically: a section without resources simply has no
resources block.

**Important:** the repository and the site are public. “Internal” notes and
teacher activities are visible in the repository and in the staff view, even
though they are not shown on learner pages. Do not put confidential information
in them.

### Formatting

Content fields accept Markdown:

```
- A bullet
  - A nested bullet
**bold text**
[link text](https://example.com)
```

Start bullets with `- ` and leave a blank line between paragraphs. Images are
not used in the course.

## Publishing checklist

Before switching a module or section to published:

- [ ] The module has a learner summary and a duration.
- [ ] Every published section has content and a task or activity.
- [ ] Matching activities have short cards and an explanation for every pair.
- [ ] Page blocks give feedback for every point or option, each quiz field has
      exactly one correct option, and chain steps have unique labels.
- [ ] Resources that learners need have working URLs.
- [ ] The learner title and statement read naturally, without internal jargon.
- [ ] No “TBD”, “still looking for”, or notes to colleagues remain in learner text.
- [ ] At least one CILO is linked.
- [ ] “Published to learners” is on for the module and its ready sections.

Check the result at `/curriculum` (staff view) and then on `/modules`. The staff
view lists anything hidden and any missing components.

## Adding a module

1. **Modules → Add module**.
2. Use an ID such as `M02`; MILO IDs then start with `M02.`.
3. Fill in the title, summary, duration, level and path.
4. Leave it unpublished until the content is ready.

The file is stored as `M02.yml`. Do not change an ID once links or references
use it.

## Editing course outcomes

- Update the title or official statement freely.
- Do **not** rename a CILO ID (`C1`, `C2`, …) once MILOs refer to it.
- Deleting CILOs is disabled on purpose. Ask the maintainer if one must be
  retired.

## If something goes wrong

- If the site does not update, the new data probably failed validation. Nothing
  is lost: the previous version stays online.
- Check the **Actions** tab of the repository for the failed deployment.
- Common causes: a duplicate ID, a MILO ID that does not start with its module, or
  a published module with no summary, duration or published section.
- Ask the maintainer to run `npm run check` for the exact message. Every change is
  in git and can be restored.
- Saving publishes immediately (there is no approval step). Use the publish
  toggles carefully on live content.

## Who can edit

Editors need a GitHub account and **write** access to the repository. Changes are
committed under your name, so the history shows who changed what.
