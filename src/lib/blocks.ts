import type { PageBlock, Resource } from '../data/schema'

export const representationLabel: Record<string, string> = {
  number: 'Number',
  text: 'Text',
  symbol: 'Symbol',
  'date-time': 'Date/time',
}

/** Plain text for search and metadata, extracted from one page block. */
export function blockText(block: PageBlock): string {
  switch (block.type) {
    case 'markdown':
      return block.content
    case 'weather-app':
      return [
        block.title,
        block.instructions,
        block.completion,
        ...block.points.flatMap((point) => [
          point.label,
          point.value,
          point.representation ?? '',
          point.explanation,
        ]),
      ].join(' ')
    case 'quiz':
      return [
        block.title,
        block.instructions,
        block.completion,
        ...block.questions.flatMap((question) => [
          question.prompt,
          question.explanation,
          ...question.fields.flatMap((field) => [
            field.label,
            ...field.options.flatMap((option) => [option.text, option.feedback]),
          ]),
        ]),
      ].join(' ')
    case 'video':
      return [
        block.title,
        ...block.checkpoints.flatMap((checkpoint) => [
          checkpoint.prompt,
          checkpoint.explanation,
          ...checkpoint.options.flatMap((option) => [
            option.text,
            option.feedback,
          ]),
        ]),
      ].join(' ')
    case 'chain':
      return [
        block.label,
        ...block.steps.flatMap((step) => [step.label, step.note]),
      ].join(' ')
    default:
      return ''
  }
}

export function pageBlocksText(blocks: PageBlock[]): string {
  return blocks.map(blockText).join(' ')
}

export function sourcesText(sources: Resource[]): string {
  return sources
    .map((source) => `${source.label} ${source.note ?? ''}`)
    .join(' ')
}
