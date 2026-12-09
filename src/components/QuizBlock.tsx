import { useEffect, useId, useRef, useState } from 'react'
import { RotateCcw } from 'lucide-react'
import type { QuizBlock as QuizBlockData } from '../data/schema'
import { cn } from '../lib/cn'

export function QuizBlock({
  block,
  onComplete,
}: {
  block: QuizBlockData
  onComplete?: () => void
}) {
  const headingId = useId()
  const radioGroup = headingId.replace(/:/g, '')
  const [selected, setSelected] = useState<Array<number | null>>(() =>
    block.questions.map(() => null),
  )
  const [checked, setChecked] = useState<boolean[]>(() =>
    block.questions.map(() => false),
  )
  const [results, setResults] = useState<Array<boolean | null>>(() =>
    block.questions.map(() => null),
  )
  const [message, setMessage] = useState('')
  const completed = useRef(false)

  const correctCount = results.filter(Boolean).length
  const allCorrect = results.length > 0 && results.every(Boolean)

  useEffect(() => {
    if (!allCorrect || completed.current) return
    completed.current = true
    onComplete?.()
    setMessage('All questions answered correctly.')
  }, [allCorrect, onComplete])

  function choose(questionIndex: number, optionIndex: number): void {
    if (results[questionIndex]) return
    setSelected((current) => {
      const next = [...current]
      next[questionIndex] = optionIndex
      return next
    })
    setChecked((current) => {
      const next = [...current]
      next[questionIndex] = false
      return next
    })
    setResults((current) => {
      const next = [...current]
      next[questionIndex] = null
      return next
    })
  }

  function check(questionIndex: number): void {
    const answer = selected[questionIndex]
    if (answer === null) return
    const question = block.questions[questionIndex]
    const correct = question.options[answer]?.correct ?? false
    const nextResults = [...results]
    nextResults[questionIndex] = correct
    setResults(nextResults)
    const nextChecked = [...checked]
    nextChecked[questionIndex] = true
    setChecked(nextChecked)
    setMessage(
      correct
        ? `Question ${questionIndex + 1} correct. ${question.explanation}`
        : `Question ${questionIndex + 1} not correct yet. Read the feedback and try again.`,
    )
  }

  function retry(questionIndex: number): void {
    setSelected((current) => {
      const next = [...current]
      next[questionIndex] = null
      return next
    })
    setChecked((current) => {
      const next = [...current]
      next[questionIndex] = false
      return next
    })
    setResults((current) => {
      const next = [...current]
      next[questionIndex] = null
      return next
    })
    setMessage(`Question ${questionIndex + 1} cleared for another attempt.`)
  }

  function reset(): void {
    setSelected(block.questions.map(() => null))
    setChecked(block.questions.map(() => false))
    setResults(block.questions.map(() => null))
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
              const answer = selected[questionIndex]
              const result = results[questionIndex]
              const isChecked = checked[questionIndex]
              const isCorrect = result === true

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

                  <div className="mt-3 space-y-2">
                    {question.options.map((option, optionIndex) => {
                      const chosen = answer === optionIndex
                      const showFeedback = chosen && isChecked

                      return (
                        <div key={optionIndex}>
                          <label
                            className={cn(
                              'flex items-start gap-3 border px-3 py-2.5 text-base leading-snug transition',
                              isCorrect
                                ? 'cursor-default'
                                : 'cursor-pointer hover:border-brand hover:bg-wash',
                              chosen ? 'border-brand bg-wash' : 'border-rule',
                              isChecked && !isCorrect && chosen && 'border-danger',
                            )}
                          >
                            <input
                              type="radio"
                              name={`quiz-${radioGroup}-${questionIndex}`}
                              checked={chosen}
                              disabled={isCorrect}
                              onChange={() => choose(questionIndex, optionIndex)}
                              className="mt-1"
                            />
                            <span>{option.text}</span>
                          </label>

                          {showFeedback && (
                            <div
                              className={cn(
                                'mt-2 border-l-4 px-3 py-2 text-sm leading-relaxed',
                                result ? 'border-success bg-paper' : 'border-danger bg-paper',
                              )}
                            >
                              <p
                                className={cn(
                                  'font-bold',
                                  result ? 'text-success' : 'text-danger',
                                )}
                              >
                                {result ? 'Correct' : 'Not quite'}
                              </p>
                              {!result && option.feedback && (
                                <p className="mt-1 text-muted">{option.feedback}</p>
                              )}
                              {!result && (
                                <p className="mt-1 text-muted">
                                  Choose another answer and check again.
                                </p>
                              )}
                              {result && question.explanation && (
                                <p className="mt-1 text-muted">{question.explanation}</p>
                              )}
                            </div>
                          )}
                        </div>
                      )
                    })}
                  </div>

                  {!isCorrect && (
                    <div className="mt-3 flex flex-wrap items-center gap-3">
                      <button
                        type="button"
                        onClick={() => check(questionIndex)}
                        disabled={answer === null}
                        className="btn btn-primary"
                      >
                        Check answer
                      </button>
                      {isChecked && result === false && (
                        <button
                          type="button"
                          onClick={() => retry(questionIndex)}
                          className="btn btn-outline"
                        >
                          Try again
                        </button>
                      )}
                      <span className="text-xs text-muted">
                        {isChecked && result === false
                          ? 'Your answer was not correct.'
                          : 'Choose one answer.'}
                      </span>
                    </div>
                  )}
                </fieldset>
              )
            })}

            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-rule pt-4">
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
              <div className="border border-brand bg-wash p-5">
                <p className="rdm-label text-brand">All questions correct</p>
                <p className="mt-2 max-w-prose text-sm leading-relaxed">
                  {block.completion || 'You have completed this check.'}
                </p>
              </div>
            )}
          </div>

          <div className="hidden print:block">
            <ol className="space-y-4">
              {block.questions.map((question, questionIndex) => (
                <li key={questionIndex}>
                  <p className="font-bold">
                    {questionIndex + 1}. {question.prompt}
                  </p>
                  <ul className="mt-1 space-y-1 text-sm">
                    {question.options.map((option, optionIndex) => (
                      <li key={optionIndex}>- {option.text}</li>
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
