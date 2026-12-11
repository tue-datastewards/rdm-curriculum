import { Fragment, useEffect, useId, useRef, useState } from 'react'
import { ArrowDown, ArrowRight, Check, RotateCcw } from 'lucide-react'
import type { QuizBlock as QuizBlockData } from '../data/schema'
import { cn } from '../lib/cn'

type Answer = number | null

export function QuizBlock({
  block,
  onComplete,
}: {
  block: QuizBlockData
  onComplete?: () => void
}) {
  const headingId = useId()
  const [selected, setSelected] = useState<Answer[][]>(() =>
    block.questions.map((question) => question.fields.map(() => null)),
  )
  const [checked, setChecked] = useState<boolean[]>(() =>
    block.questions.map(() => false),
  )
  const [results, setResults] = useState<Array<Array<boolean | null>>>(() =>
    block.questions.map((question) => question.fields.map(() => null)),
  )
  const [message, setMessage] = useState('')
  const completed = useRef(false)

  function questionCorrect(questionIndex: number): boolean {
    return (
      results[questionIndex].length > 0 &&
      results[questionIndex].every((value) => value === true)
    )
  }

  const correctCount = block.questions.filter((_, index) =>
    questionCorrect(index),
  ).length
  const allCorrect =
    block.questions.length > 0 && correctCount === block.questions.length

  useEffect(() => {
    if (!allCorrect || completed.current) return
    completed.current = true
    onComplete?.()
    setMessage('All questions answered correctly.')
  }, [allCorrect, onComplete])

  function choose(
    questionIndex: number,
    fieldIndex: number,
    value: Answer,
  ): void {
    if (questionCorrect(questionIndex)) return

    setSelected((current) => {
      const next = current.map((row) => [...row])
      next[questionIndex][fieldIndex] = value
      return next
    })
    setChecked((current) => {
      const next = [...current]
      next[questionIndex] = false
      return next
    })
    setResults((current) => {
      const next = current.map((row) => [...row])
      next[questionIndex] = next[questionIndex].map(() => null)
      return next
    })
  }

  function check(questionIndex: number): void {
    const question = block.questions[questionIndex]
    const answers = selected[questionIndex]
    if (answers.some((value) => value === null)) return

    const nextResults = question.fields.map((field, fieldIndex) => {
      const selectedIndex = answers[fieldIndex]
      const correctIndex = field.options.findIndex((option) => option.correct)
      return selectedIndex === correctIndex
    })

    setResults((current) => {
      const next = current.map((row) => [...row])
      next[questionIndex] = nextResults
      return next
    })
    setChecked((current) => {
      const next = [...current]
      next[questionIndex] = true
      return next
    })

    const correctFields = nextResults.filter(Boolean).length
    setMessage(
      correctFields === question.fields.length
        ? `Question ${questionIndex + 1} correct. ${question.explanation}`
        : `Question ${questionIndex + 1}: ${correctFields} of ${question.fields.length} fields correct. Read the feedback and try again.`,
    )
  }

  function retry(questionIndex: number): void {
    setSelected((current) => {
      const next = current.map((row) => [...row])
      next[questionIndex] = next[questionIndex].map(() => null)
      return next
    })
    setChecked((current) => {
      const next = [...current]
      next[questionIndex] = false
      return next
    })
    setResults((current) => {
      const next = current.map((row) => [...row])
      next[questionIndex] = next[questionIndex].map(() => null)
      return next
    })
    setMessage(`Question ${questionIndex + 1} cleared for another attempt.`)
  }

  function reset(): void {
    setSelected(
      block.questions.map((question) => question.fields.map(() => null)),
    )
    setChecked(block.questions.map(() => false))
    setResults(
      block.questions.map((question) => question.fields.map(() => null)),
    )
    completed.current = false
    setMessage('Quiz reset.')
  }

  return (
    <section className="mt-8 max-w-3xl" aria-labelledby={headingId}>
      <div className="border border-rule">
        <header className="border-b border-rule bg-wash p-5 sm:p-6">
          <p className="rdm-label text-brand">Quiz</p>
          <h3
            id={headingId}
            className="mt-2 text-xl font-bold leading-tight tracking-tight"
          >
            {block.title}
          </h3>
          {block.instructions && (
            <p className="mt-2 text-sm leading-relaxed text-muted">
              {block.instructions}
            </p>
          )}
        </header>

        <div className="p-5 sm:p-6">
          <div className="print-hide space-y-6">
            {block.questions.map((question, questionIndex) => {
              const answers = selected[questionIndex]
              const questionResults = results[questionIndex]
              const isChecked = checked[questionIndex]
              const isCorrect = questionCorrect(questionIndex)
              const allFieldsSelected = answers.every((value) => value !== null)
              const correctFields = questionResults.filter(Boolean).length

              return (
                <fieldset
                  key={questionIndex}
                  className="border-t border-rule pt-5 first:border-t-0 first:pt-0"
                >
                  <legend className="rdm-label text-muted">
                    Question {questionIndex + 1} of {block.questions.length}
                  </legend>
                  <p className="mt-2 text-base font-medium leading-snug">
                    {question.prompt}
                  </p>

                  <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-end">
                    {question.fields.map((field, fieldIndex) => {
                      const result = isChecked
                        ? questionResults[fieldIndex]
                        : null

                      return (
                        <Fragment key={`${questionIndex}-${fieldIndex}`}>
                          <label className="block flex-1">
                            <span className="rdm-label text-muted">
                              {field.label}
                            </span>
                            <select
                              value={answers[fieldIndex] ?? ''}
                              disabled={isCorrect}
                              onChange={(event) =>
                                choose(
                                  questionIndex,
                                  fieldIndex,
                                  event.target.value === ''
                                    ? null
                                    : Number(event.target.value),
                                )
                              }
                              aria-invalid={result === false}
                              className={cn(
                                'mt-1 w-full border bg-paper px-3 py-2 text-sm text-ink transition',
                                result === true
                                  ? 'border-success'
                                  : result === false
                                    ? 'border-danger'
                                    : 'border-rule',
                                isCorrect && 'cursor-default opacity-70',
                              )}
                            >
                              <option value="">Choose…</option>
                              {field.options.map((option, optionIndex) => (
                                <option key={optionIndex} value={optionIndex}>
                                  {option.text}
                                </option>
                              ))}
                            </select>
                          </label>

                          {fieldIndex < question.fields.length - 1 && (
                            <>
                              <span
                                className="hidden shrink-0 pb-3 sm:flex"
                                aria-hidden="true"
                              >
                                <ArrowRight className="h-4 w-4 text-brand" />
                              </span>
                              <span
                                className="flex shrink-0 justify-center sm:hidden"
                                aria-hidden="true"
                              >
                                <ArrowDown className="h-4 w-4 text-brand" />
                              </span>
                            </>
                          )}
                        </Fragment>
                      )
                    })}
                  </div>

                  {isChecked && !isCorrect && (
                    <div className="mt-3 space-y-2">
                      {question.fields.map((field, fieldIndex) => {
                        const result = questionResults[fieldIndex]
                        if (result === null) return null
                        const answer = answers[fieldIndex]
                        const option =
                          answer !== null ? field.options[answer] : undefined

                        return (
                          <div
                            key={fieldIndex}
                            className={cn(
                              'border-l-4 px-3 py-2 text-sm leading-relaxed',
                              result
                                ? 'border-success bg-paper'
                                : 'border-danger bg-paper',
                            )}
                          >
                            <p
                              className={cn(
                                'font-bold',
                                result ? 'text-success' : 'text-danger',
                              )}
                            >
                              {field.label}: {result ? 'correct' : 'not quite'}
                            </p>
                            {option?.feedback && (
                              <p className="mt-1 text-muted">
                                {option.feedback}
                              </p>
                            )}
                          </div>
                        )
                      })}
                    </div>
                  )}

                  {!isCorrect && (
                    <div className="mt-3 flex flex-wrap items-center gap-3">
                      <button
                        type="button"
                        onClick={() => check(questionIndex)}
                        disabled={!allFieldsSelected}
                        className="btn btn-primary"
                      >
                        Check answer
                      </button>
                      {isChecked && (
                        <button
                          type="button"
                          onClick={() => retry(questionIndex)}
                          className="btn btn-outline"
                        >
                          Try again
                        </button>
                      )}
                      <span className="text-xs text-muted">
                        {!allFieldsSelected
                          ? 'Choose an option in every field.'
                          : isChecked
                            ? `${correctFields} of ${question.fields.length} fields correct.`
                            : 'Ready to check.'}
                      </span>
                    </div>
                  )}

                  {isCorrect && (
                    <div className="mt-3 border border-success bg-paper p-3">
                      <p className="flex items-center gap-1.5 text-sm font-bold text-success">
                        <Check className="h-4 w-4" aria-hidden="true" />
                        Correct
                      </p>
                      {question.explanation && (
                        <p className="mt-1 text-sm leading-relaxed text-muted">
                          {question.explanation}
                        </p>
                      )}
                    </div>
                  )}
                </fieldset>
              )
            })}
          </div>

          <div className="print-hide mt-6 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-rule pt-4">
            <p className="text-sm">
              <span className="font-bold">{correctCount}</span> of{' '}
              {block.questions.length} correct.
            </p>
            <button
              type="button"
              onClick={reset}
              className="ml-auto inline-flex cursor-pointer items-center gap-1 text-[11px] font-bold uppercase tracking-[0.06em] text-muted underline decoration-1 underline-offset-2 hover:text-brand"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Start over
            </button>
          </div>

          {allCorrect && (
            <div className="mt-6 border border-brand bg-wash p-5 print-hide">
              <p className="rdm-label text-brand">All questions correct</p>
              <p className="mt-2 max-w-prose text-sm leading-relaxed">
                {block.completion || 'You have completed this check.'}
              </p>
            </div>
          )}

          <div className="hidden print:block">
            <ol className="space-y-4">
              {block.questions.map((question, questionIndex) => (
                <li key={questionIndex}>
                  <p className="font-bold">
                    {questionIndex + 1}. {question.prompt}
                  </p>
                  <ul className="mt-1 space-y-1 text-sm">
                    {question.fields.map((field, fieldIndex) => (
                      <li key={fieldIndex}>
                        <span className="font-bold">{field.label}:</span>{' '}
                        ______________________
                      </li>
                    ))}
                  </ul>
                </li>
              ))}
            </ol>
            <p className="mt-3 text-sm text-muted">
              Answers and feedback are available in the online version.
            </p>
          </div>
        </div>
      </div>

      <p className="sr-only" role="status" aria-live="polite">
        {message}
      </p>
    </section>
  )
}
