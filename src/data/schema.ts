import { z } from 'zod'

/**
 * The YAML files in /data are the single source of truth. This schema is the
 * contract between the content, the site, the editor (Pages CMS) and the
 * validation script (`npm run check`).
 */

const idPatterns = {
  cilo: /^C\d{1,2}$/,
  module: /^M\d{2}$/,
  milo: /^M\d{2}\.[A-Z]$/,
}

const httpUrl = z
  .string()
  .refine((value) => /^https?:\/\/\S+$/.test(value), 'Must be an http(s) URL')

export const PHASES = ['preparatory', 'in-session'] as const
export const STATUSES = ['complete', 'migrated', 'draft'] as const
export const LEARNING_PATHS = ['core', 'elective', 'all'] as const
export const LEVELS = ['introductory', 'intermediate', 'advanced'] as const

export const CiloSchema = z.object({
  id: z.string().regex(idPatterns.cilo, 'CILO id must look like C1'),
  title: z.string().min(1),
  statement: z.string().min(1),
})

export const ResourceSchema = z.object({
  label: z.string().min(1),
  url: httpUrl.optional(),
  note: z.string().optional(),
})

export const TeachingSchema = z.object({
  teacher: z.string().default(''),
  learner: z.string().default(''),
})

export const MatchPairSchema = z.object({
  problem: z.string().trim().min(1),
  solution: z.string().trim().min(1),
  explanation: z.string().trim().default(''),
})

export const MatchRoundSchema = z.object({
  title: z.string().trim().default(''),
  pairs: z.array(MatchPairSchema).min(2).max(10),
})

export const MatchActivitySchema = z.object({
  title: z.string().trim().default(''),
  instructions: z.string().trim().default(''),
  rounds: z.array(MatchRoundSchema).min(1),
})

export const WEATHER_AREAS = ['header', 'hero', 'details', 'chrome'] as const
export const REPRESENTATIONS = ['number', 'text', 'symbol', 'date-time'] as const

export const WeatherPointSchema = z.object({
  id: z
    .string()
    .regex(
      /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
      'Weather point id must be lowercase words separated by hyphens',
    ),
  label: z.string().trim().min(1),
  value: z.string().trim().min(1),
  area: z.enum(WEATHER_AREAS),
  isData: z.boolean().default(true),
  representation: z.enum(REPRESENTATIONS).optional(),
  emphasis: z.boolean().default(false),
  explanation: z.string().trim().default(''),
})

export const WeatherAppBlockSchema = z.object({
  type: z.literal('weather-app'),
  title: z.string().trim().default('Find data'),
  instructions: z.string().trim().default(''),
  completion: z.string().trim().default(''),
  points: z.array(WeatherPointSchema).min(1),
})

export const QuizOptionSchema = z.object({
  text: z.string().trim().min(1),
  correct: z.boolean().default(false),
  feedback: z.string().trim().default(''),
})

export const QuizFieldSchema = z.object({
  label: z.string().trim().min(1),
  options: z.array(QuizOptionSchema).min(2).max(4),
})

export const QuizQuestionSchema = z.object({
  prompt: z.string().trim().min(1),
  fields: z.array(QuizFieldSchema).min(2).max(4),
  explanation: z.string().trim().default(''),
})

export const QuizBlockSchema = z.object({
  type: z.literal('quiz'),
  title: z.string().trim().default('Test your knowledge'),
  instructions: z.string().trim().default(''),
  completion: z.string().trim().default(''),
  questions: z.array(QuizQuestionSchema).min(1).max(5),
})

export const MarkdownBlockSchema = z.object({
  type: z.literal('markdown'),
  content: z.string().trim().min(1),
})

export const VideoCheckpointOptionSchema = z.object({
  text: z.string().trim().min(1),
  correct: z.boolean().default(false),
  feedback: z.string().trim().default(''),
})

export const VideoCheckpointSchema = z.object({
  at: z.number().nonnegative(),
  prompt: z.string().trim().min(1),
  options: z.array(VideoCheckpointOptionSchema).min(2).max(5),
  explanation: z.string().trim().default(''),
})

export const VideoBlockSchema = z.object({
  type: z.literal('video'),
  title: z.string().trim().min(1),
  src: httpUrl,
  checkpoints: z.array(VideoCheckpointSchema).default([]),
})

export const ChainStepSchema = z.object({
  label: z.string().trim().min(1),
  note: z.string().trim().default(''),
})

export const ChainBlockSchema = z.object({
  type: z.literal('chain'),
  label: z.string().trim().min(1),
  steps: z.array(ChainStepSchema).min(2).max(5),
})

export const PageBlockSchema = z.discriminatedUnion('type', [
  MarkdownBlockSchema,
  VideoBlockSchema,
  WeatherAppBlockSchema,
  QuizBlockSchema,
  ChainBlockSchema,
])

export const MiloPageSchema = z.object({
  slug: z
    .string()
    .regex(
      /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
      'Page slug must be lowercase words separated by hyphens',
    ),
  title: z.string().min(1),
  summary: z.string().default(''),
  published: z.boolean().default(false),
  content: z.string().default(''),
  blocks: z.array(PageBlockSchema).default([]),
  sources: z.array(ResourceSchema).default([]),
})

export const MiloSchema = z.object({
  id: z.string().regex(idPatterns.milo, 'MILO id must look like M01.A'),
  statement: z.string().min(1),
  learnerTitle: z.string().default(''),
  learnerStatement: z.string().default(''),
  phase: z.enum(PHASES).default('in-session'),
  status: z.enum(STATUSES).default('complete'),
  published: z.boolean().default(false),
  cilos: z.array(z.string()).default([]),
  content: z.string().default(''),
  pages: z.array(MiloPageSchema).default([]),
  teaching: TeachingSchema.default({ teacher: '', learner: '' }),
  resources: z.array(ResourceSchema).default([]),
  assessment: z.string().default(''),
  activity: MatchActivitySchema.optional(),
  notes: z.string().optional(),
})

export const ModuleSchema = z.object({
  id: z.string().regex(idPatterns.module, 'Module id must look like M01'),
  title: z.string().min(1),
  summary: z.string().default(''),
  description: z.string().default(''),
  duration: z.string().default(''),
  level: z.enum(LEVELS).default('introductory'),
  learningPath: z.enum(LEARNING_PATHS).default('core'),
  prerequisites: z.string().default(''),
  published: z.boolean().default(false),
  milos: z.array(MiloSchema).default([]),
})

export const CourseSchema = z.object({
  title: z.string().min(1),
  subtitle: z.string().optional(),
  tagline: z.string().default(''),
  audience: z.string().default(''),
  duration: z.string().default(''),
  contact: z.string().default(''),
  version: z.string().min(1),
  description: z.string().default(''),
})

export const CurriculumSchema = z.object({
  course: CourseSchema,
  cilos: z.array(CiloSchema),
  modules: z.array(ModuleSchema),
})

export type Cilo = z.infer<typeof CiloSchema>
export type Resource = z.infer<typeof ResourceSchema>
export type Teaching = z.infer<typeof TeachingSchema>
export type MatchPair = z.infer<typeof MatchPairSchema>
export type MatchRound = z.infer<typeof MatchRoundSchema>
export type MatchActivity = z.infer<typeof MatchActivitySchema>
export type WeatherPoint = z.infer<typeof WeatherPointSchema>
export type WeatherAppBlock = z.infer<typeof WeatherAppBlockSchema>
export type QuizOption = z.infer<typeof QuizOptionSchema>
export type QuizField = z.infer<typeof QuizFieldSchema>
export type QuizQuestion = z.infer<typeof QuizQuestionSchema>
export type QuizBlock = z.infer<typeof QuizBlockSchema>
export type MarkdownBlock = z.infer<typeof MarkdownBlockSchema>
export type VideoCheckpointOption = z.infer<typeof VideoCheckpointOptionSchema>
export type VideoCheckpoint = z.infer<typeof VideoCheckpointSchema>
export type VideoBlock = z.infer<typeof VideoBlockSchema>
export type ChainStep = z.infer<typeof ChainStepSchema>
export type ChainBlock = z.infer<typeof ChainBlockSchema>
export type PageBlock = z.infer<typeof PageBlockSchema>
export type MiloPage = z.infer<typeof MiloPageSchema>
export type Milo = z.infer<typeof MiloSchema>
export type Module = z.infer<typeof ModuleSchema>
export type Course = z.infer<typeof CourseSchema>
export type Curriculum = z.infer<typeof CurriculumSchema>
export type Status = (typeof STATUSES)[number]
export type Phase = (typeof PHASES)[number]
export type LearningPath = (typeof LEARNING_PATHS)[number]
export type Level = (typeof LEVELS)[number]

export type Severity = 'error' | 'warning'

export type ValidationIssue = {
  severity: Severity
  code: string
  message: string
  where?: string
}

function duplicates<T>(items: T[], key: (item: T) => string): string[] {
  const seen = new Set<string>()
  const dupes = new Set<string>()
  for (const item of items) {
    const value = key(item)
    if (seen.has(value)) dupes.add(value)
    seen.add(value)
  }
  return [...dupes]
}

/** Compare matching-card text without case or whitespace noise. */
function normalizeMatchText(value: string): string {
  return value.trim().toLowerCase().replace(/\s+/g, ' ')
}

/** Duplicate display values, compared without case or whitespace noise. */
function duplicateTexts<T>(items: T[], text: (item: T) => string): string[] {
  const seen = new Set<string>()
  const dupes = new Set<string>()
  for (const item of items) {
    const value = text(item)
    const key = normalizeMatchText(value)
    if (seen.has(key)) dupes.add(value)
    seen.add(key)
  }
  return [...dupes]
}

/** Components that are still empty for a MILO, in display order. */
export function missingComponents(milo: Milo): string[] {
  const missing: string[] = []
  if (!milo.content.trim()) missing.push('content')
  if (!milo.teaching.teacher.trim()) missing.push("teacher's activity")
  if (!milo.teaching.learner.trim()) missing.push("learner's activity")
  if (milo.resources.length === 0) missing.push('resources')
  if (!milo.assessment.trim()) missing.push('assessment')
  return missing
}

/**
 * Referential and editorial checks. Errors block the build; warnings are
 * intentionally allowed so that unfinished modules can be published as drafts.
 */
export function validateCurriculum(curriculum: Curriculum): ValidationIssue[] {
  const issues: ValidationIssue[] = []

  const ciloIds = new Set(curriculum.cilos.map((cilo) => cilo.id))
  const miloEntries = curriculum.modules.flatMap((module) =>
    module.milos.map((milo) => ({ module, milo })),
  )

  for (const id of duplicates(curriculum.cilos, (cilo) => cilo.id)) {
    issues.push({
      severity: 'error',
      code: 'duplicate-cilo',
      message: `CILO id "${id}" is defined more than once.`,
      where: 'data/cilos',
    })
  }

  for (const id of duplicates(curriculum.modules, (module) => module.id)) {
    issues.push({
      severity: 'error',
      code: 'duplicate-module',
      message: `Module id "${id}" is defined more than once.`,
      where: 'data/modules',
    })
  }

  for (const id of duplicates(miloEntries, ({ milo }) => milo.id)) {
    issues.push({
      severity: 'error',
      code: 'duplicate-milo',
      message: `MILO id "${id}" is used more than once.`,
      where: 'data/modules',
    })
  }

  for (const { module, milo } of miloEntries) {
    if (!milo.id.startsWith(`${module.id}.`)) {
      issues.push({
        severity: 'error',
        code: 'milo-prefix',
        message: `MILO "${milo.id}" lives in module ${module.id}; its id should start with "${module.id}.".`,
        where: `${module.id} / ${milo.id}`,
      })
    }

    for (const ciloId of milo.cilos) {
      if (!ciloIds.has(ciloId)) {
        issues.push({
          severity: 'error',
          code: 'unknown-cilo',
          message: `MILO "${milo.id}" refers to CILO "${ciloId}", which does not exist.`,
          where: `${module.id} / ${milo.id}`,
        })
      }
    }

    if (milo.cilos.length === 0) {
      issues.push({
        severity: 'warning',
        code: 'unaligned-milo',
        message: `MILO "${milo.id}" is not linked to any CILO.`,
        where: `${module.id} / ${milo.id}`,
      })
    }

    const missing = missingComponents(milo)
    if (missing.length > 0) {
      issues.push({
        severity: 'warning',
        code: 'incomplete-milo',
        message: `MILO "${milo.id}" is missing: ${missing.join(', ')}.`,
        where: `${module.id} / ${milo.id}`,
      })
    }

    if (milo.activity) {
      milo.activity.rounds.forEach((round, roundIndex) => {
        const roundLabel = round.title || `round ${roundIndex + 1}`
        const where = `${module.id} / ${milo.id} / ${roundLabel}`

        if (round.pairs.length > 6) {
          issues.push({
            severity: 'warning',
            code: 'activity-round-size',
            message: `Matching activity "${roundLabel}" has ${round.pairs.length} pairs; more than 6 is hard to use on a phone.`,
            where,
          })
        }

        for (const problem of duplicateTexts(round.pairs, (pair) => pair.problem)) {
          issues.push({
            severity: 'error',
            code: 'activity-duplicate-problem',
            message: `Matching activity "${roundLabel}" repeats the problem "${problem}".`,
            where,
          })
        }

        for (const solution of duplicateTexts(round.pairs, (pair) => pair.solution)) {
          issues.push({
            severity: 'error',
            code: 'activity-duplicate-solution',
            message: `Matching activity "${roundLabel}" repeats the practice "${solution}".`,
            where,
          })
        }

        const unexplained = round.pairs.filter((pair) => !pair.explanation).length
        if (unexplained > 0) {
          issues.push({
            severity: 'warning',
            code: 'activity-missing-explanation',
            message: `Matching activity "${roundLabel}" has ${unexplained} pair(s) without an explanation; learners get no feedback for them.`,
            where,
          })
        }
      })
    }

    for (const slug of duplicates(milo.pages, (page) => page.slug)) {
      issues.push({
        severity: 'error',
        code: 'duplicate-page',
        message: `MILO "${milo.id}" has more than one page with slug "${slug}".`,
        where: `${module.id} / ${milo.id}`,
      })
    }

    if (milo.pages.some((page) => page.slug === 'activity')) {
      issues.push({
        severity: 'error',
        code: 'reserved-page-slug',
        message: `MILO "${milo.id}" uses the reserved page slug "activity".`,
        where: `${module.id} / ${milo.id}`,
      })
    }

    for (const page of milo.pages) {
      const pageWhere = `${module.id} / ${milo.id} / ${page.slug}`

      for (const block of page.blocks) {
        if (block.type === 'weather-app') {
          const label = block.title || page.title
          const dataPoints = block.points.filter((point) => point.isData)

          if (dataPoints.length === 0) {
            issues.push({
              severity: 'error',
              code: 'weather-no-data',
              message: `Weather app "${label}" has no data points; learners would have nothing to find.`,
              where: pageWhere,
            })
          }

          for (const id of duplicates(block.points, (point) => point.id)) {
            issues.push({
              severity: 'error',
              code: 'weather-duplicate-point',
              message: `Weather app "${label}" repeats the point id "${id}".`,
              where: pageWhere,
            })
          }

          for (const point of dataPoints.filter((item) => !item.representation)) {
            issues.push({
              severity: 'warning',
              code: 'weather-missing-representation',
              message: `Weather point "${point.label}" is data but has no representation (number, text, symbol or date/time).`,
              where: pageWhere,
            })
          }

          for (const point of block.points.filter((item) => !item.explanation.trim())) {
            issues.push({
              severity: 'warning',
              code: 'weather-missing-explanation',
              message: `Weather point "${point.label}" has no explanation; learners get no feedback for it.`,
              where: pageWhere,
            })
          }
        }

        if (block.type === 'quiz') {
          block.questions.forEach((question, questionIndex) => {
            const questionLabel = `question ${questionIndex + 1}`

            for (const label of duplicateTexts(question.fields, (field) => field.label)) {
              issues.push({
                severity: 'error',
                code: 'quiz-duplicate-field',
                message: `Quiz ${questionLabel} repeats the field "${label}".`,
                where: pageWhere,
              })
            }

            question.fields.forEach((field, fieldIndex) => {
              const fieldLabel = field.label || `field ${fieldIndex + 1}`
              const correct = field.options.filter((option) => option.correct).length

              if (correct !== 1) {
                issues.push({
                  severity: 'error',
                  code: 'quiz-correct-option',
                  message: `Quiz ${questionLabel}, ${fieldLabel}, has ${correct} correct options; exactly one is required.`,
                  where: pageWhere,
                })
              }

              for (const text of duplicateTexts(field.options, (option) => option.text)) {
                issues.push({
                  severity: 'error',
                  code: 'quiz-duplicate-option',
                  message: `Quiz ${questionLabel}, ${fieldLabel}, repeats the option "${text}".`,
                  where: pageWhere,
                })
              }

              const missingFeedback = field.options.filter(
                (option) => !option.feedback.trim(),
              ).length
              if (missingFeedback > 0) {
                issues.push({
                  severity: 'warning',
                  code: 'quiz-field-missing-feedback',
                  message: `Quiz ${questionLabel}, ${fieldLabel}, has ${missingFeedback} option(s) without feedback.`,
                  where: pageWhere,
                })
              }
            })

            if (!question.explanation.trim()) {
              issues.push({
                severity: 'warning',
                code: 'quiz-missing-explanation',
                message: `Quiz ${questionLabel} has no explanation.`,
                where: pageWhere,
              })
            }
          })
        }

        if (block.type === 'chain') {
          for (const label of duplicateTexts(block.steps, (step) => step.label)) {
            issues.push({
              severity: 'error',
              code: 'chain-duplicate-step',
              message: `Chain "${block.label}" repeats the step "${label}".`,
              where: pageWhere,
            })
          }
        }

        if (block.type === 'video' && block.checkpoints.length > 0) {
          block.checkpoints.forEach((checkpoint, checkpointIndex) => {
            const checkpointLabel = `checkpoint ${checkpointIndex + 1}`

            if (
              checkpointIndex > 0 &&
              checkpoint.at <= block.checkpoints[checkpointIndex - 1].at
            ) {
              issues.push({
                severity: 'error',
                code: 'video-checkpoint-order',
                message: `Video ${checkpointLabel} must be placed after checkpoint ${checkpointIndex} (timestamps must increase).`,
                where: pageWhere,
              })
            }

            const correct = checkpoint.options.filter(
              (option) => option.correct,
            ).length
            if (correct !== 1) {
              issues.push({
                severity: 'error',
                code: 'video-correct-option',
                message: `Video ${checkpointLabel} has ${correct} correct options; exactly one is required.`,
                where: pageWhere,
              })
            }

            for (const text of duplicateTexts(
              checkpoint.options,
              (option) => option.text,
            )) {
              issues.push({
                severity: 'error',
                code: 'video-duplicate-option',
                message: `Video ${checkpointLabel} repeats the option "${text}".`,
                where: pageWhere,
              })
            }

            const missingFeedback = checkpoint.options.filter(
              (option) => !option.feedback.trim(),
            ).length
            if (missingFeedback > 0) {
              issues.push({
                severity: 'warning',
                code: 'video-missing-feedback',
                message: `Video ${checkpointLabel} has ${missingFeedback} option(s) without feedback.`,
                where: pageWhere,
              })
            }

            if (!checkpoint.explanation.trim()) {
              issues.push({
                severity: 'warning',
                code: 'video-missing-explanation',
                message: `Video ${checkpointLabel} has no explanation.`,
                where: pageWhere,
              })
            }
          })
        }
      }

      if (page.published && !page.content.trim() && page.blocks.length === 0) {
        issues.push({
          severity: 'error',
          code: 'published-page-content',
          message: `Page "${milo.id}/${page.slug}" is published but has no content.`,
          where: `${module.id} / ${milo.id}`,
        })
      }
    }
  }

  for (const cilo of curriculum.cilos) {
    const served = miloEntries.some(({ milo }) => milo.cilos.includes(cilo.id))
    if (!served) {
      issues.push({
        severity: 'warning',
        code: 'uncovered-cilo',
        message: `CILO "${cilo.id} (${cilo.title})" is not addressed by any MILO yet.`,
        where: 'data/cilos',
      })
    }
  }

  for (const module of curriculum.modules) {
    if (module.milos.length === 0) {
      issues.push({
        severity: 'warning',
        code: 'empty-module',
        message: `Module "${module.id}" has no MILOs yet.`,
        where: module.id,
      })
    }
  }

  // Learner-facing checks: anything published must be complete enough to read.
  for (const module of curriculum.modules.filter((item) => item.published)) {
    if (!module.summary.trim()) {
      issues.push({
        severity: 'error',
        code: 'published-module-summary',
        message: `Published module "${module.id}" needs a summary for the learner view.`,
        where: module.id,
      })
    }
    if (!module.duration.trim()) {
      issues.push({
        severity: 'error',
        code: 'published-module-duration',
        message: `Published module "${module.id}" needs a duration for the learner view.`,
        where: module.id,
      })
    }
    if (!module.milos.some((milo) => milo.published)) {
      issues.push({
        severity: 'error',
        code: 'published-module-empty',
        message: `Published module "${module.id}" has no published MILOs.`,
        where: module.id,
      })
    }
  }

  for (const { module, milo } of miloEntries.filter(({ milo }) => milo.published)) {
    if (!milo.content.trim()) {
      issues.push({
        severity: 'error',
        code: 'published-milo-content',
        message: `MILO "${milo.id}" is published but has no content.`,
        where: `${module.id} / ${milo.id}`,
      })
    }
    if (milo.resources.length > 0 && milo.resources.every((resource) => !resource.url)) {
      issues.push({
        severity: 'warning',
        code: 'published-resources',
        message: `MILO "${milo.id}" only has resources without links; learners cannot open them.`,
        where: `${module.id} / ${milo.id}`,
      })
    }
  }

  const hasPublishedMilos = miloEntries.some(({ milo }) => milo.published)
  if (hasPublishedMilos) {
    for (const cilo of curriculum.cilos) {
      const served = miloEntries.some(
        ({ milo }) => milo.published && milo.cilos.includes(cilo.id),
      )
      if (!served) {
        issues.push({
          severity: 'warning',
          code: 'learner-uncovered-cilo',
          message: `CILO "${cilo.id}" is not addressed by any published MILO.`,
          where: 'data/cilos',
        })
      }
    }
  }

  return issues
}
