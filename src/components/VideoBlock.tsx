import { useEffect, useId, useRef, useState } from 'react'
import { Check, ChevronRight, RotateCcw } from 'lucide-react'
import type {
  VideoBlock as VideoBlockData,
  VideoCheckpoint,
} from '../data/schema'
import { cn } from '../lib/cn'
import {
  createPeerTubePlayer,
  type PeerTubePlayer,
  type PlaybackStatus,
} from '../lib/peertube'

function formatTime(seconds: number): string {
  const whole = Math.max(0, Math.floor(seconds))
  const minutes = Math.floor(whole / 60)
  const remainder = whole % 60
  return `${minutes}:${String(remainder).padStart(2, '0')}`
}

function interactiveSrc(src: string): string {
  try {
    const url = new URL(src)
    url.searchParams.set('api', '1')
    return url.toString()
  } catch {
    return src
  }
}

function shuffledIndices(length: number): number[] {
  const indices = Array.from({ length }, (_, index) => index)
  for (let index = indices.length - 1; index > 0; index -= 1) {
    const randomIndex = Math.floor(Math.random() * (index + 1))
    const swap = indices[index]
    indices[index] = indices[randomIndex]
    indices[randomIndex] = swap
  }
  return indices
}

export function VideoBlock({
  block,
  onComplete,
}: {
  block: VideoBlockData
  onComplete?: () => void
}) {
  const checkpoints = block.checkpoints
  const hasCheckpoints = checkpoints.length > 0
  const baseId = useId()
  const questionTitleId = `${baseId}-question`
  const iframeRef = useRef<HTMLIFrameElement>(null)
  const playerRef = useRef<PeerTubePlayer | null>(null)
  const questionRef = useRef<HTMLDivElement>(null)
  const activeRef = useRef<number | null>(null)
  const answeredRef = useRef<boolean[]>(checkpoints.map(() => false))
  const skippedRef = useRef<boolean[]>(checkpoints.map(() => false))
  const completedRef = useRef(false)
  const durationRef = useRef<number | null>(null)
  const lastPositionRef = useRef(0)
  const navigatingRef = useRef(false)
  const endedRef = useRef(false)

  const [apiFailed, setApiFailed] = useState(false)
  const [duration, setDuration] = useState<number | null>(null)
  const [activeIndex, setActiveIndex] = useState<number | null>(null)
  const [optionOrders] = useState<number[][]>(() =>
    checkpoints.map((checkpoint) =>
      shuffledIndices(checkpoint.options.length),
    ),
  )
  const [answered, setAnswered] = useState<boolean[]>(() =>
    checkpoints.map(() => false),
  )
  const [selected, setSelected] = useState<number | null>(null)
  const [checked, setChecked] = useState(false)
  const [message, setMessage] = useState('')

  function openCheckpoint(index: number): void {
    activeRef.current = index
    setActiveIndex(index)
    setSelected(null)
    setChecked(false)
    setMessage(
      `Checkpoint ${index + 1} of ${checkpoints.length}. Answer the question to continue.`,
    )
    const player = playerRef.current
    if (player) void player.pause().catch(() => {})
  }

  useEffect(() => {
    if (!hasCheckpoints) return
    const iframe = iframeRef.current
    if (!iframe) return

    let cancelled = false
    const player = createPeerTubePlayer(iframe)
    playerRef.current = player

    function handleStatus(status: PlaybackStatus): void {
      if (cancelled) return

      const parsedDuration = Number(status.duration)
      if (
        Number.isFinite(parsedDuration) &&
        parsedDuration > 0 &&
        parsedDuration !== durationRef.current
      ) {
        durationRef.current = parsedDuration
        setDuration(parsedDuration)
      }

      const rawPosition =
        typeof status.position === 'number' && Number.isFinite(status.position)
          ? status.position
          : 0
      const ended = status.playbackState === 'ended'
      endedRef.current = ended
      const previousPosition = lastPositionRef.current
      lastPositionRef.current = ended
        ? Math.max(rawPosition, durationRef.current ?? 0)
        : rawPosition
      // Treat the ended state as past the final timestamp so a checkpoint at
      // the video's duration reliably opens even if the last reported position
      // stops just short of it.
      const position = ended ? Number.POSITIVE_INFINITY : rawPosition

      if (navigatingRef.current) return

      if (activeRef.current !== null) {
        // Switching checkpoints via the rail is handled directly; if playback
        // or a native seek moves past another unanswered checkpoint, show it.
        const active = activeRef.current
        const nextIndex = checkpoints.findIndex(
          (checkpoint, index) =>
            index > active &&
            !answeredRef.current[index] &&
            !skippedRef.current[index] &&
            previousPosition < checkpoint.at &&
            position >= checkpoint.at,
        )
        if (nextIndex >= 0) openCheckpoint(nextIndex)
        return
      }

      const nextIndex = checkpoints.findIndex(
        (checkpoint, index) =>
          !answeredRef.current[index] &&
          !skippedRef.current[index] &&
          position >= checkpoint.at,
      )
      if (nextIndex < 0) return
      openCheckpoint(nextIndex)
    }

    const offStatus = player.onPlaybackStatus(handleStatus)
    player.ready.catch(() => {
      if (cancelled) return
      setApiFailed(true)
    })

    return () => {
      cancelled = true
      offStatus()
      if (playerRef.current === player) playerRef.current = null
      player.destroy()
    }
  }, [checkpoints, hasCheckpoints])

  useEffect(() => {
    if (activeIndex === null) return
    const card = questionRef.current
    if (!card) return
    card.focus({ preventScroll: true })
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    card.scrollIntoView({
      block: 'nearest',
      behavior: reduceMotion ? 'auto' : 'smooth',
    })
  }, [activeIndex])

  const activeQuestion =
    activeIndex !== null ? checkpoints[activeIndex] : undefined
  const selectedOption =
    activeQuestion && selected !== null
      ? activeQuestion.options[selected]
      : undefined
  const answeredCount = answered.filter(Boolean).length
  const complete = hasCheckpoints && answeredCount === checkpoints.length

  function resumePlayback(checkpoint?: VideoCheckpoint): void {
    const duration = durationRef.current
    if (
      endedRef.current ||
      (duration !== null &&
        (lastPositionRef.current >= duration - 0.25 ||
          (checkpoint !== undefined && checkpoint.at >= duration - 0.25)))
    ) {
      return
    }
    const player = playerRef.current
    if (player) void player.play().catch(() => {})
  }

  function checkAnswer(): void {
    if (activeIndex === null || selected === null) return
    const question = checkpoints[activeIndex]
    const option = question.options[selected]
    if (!option) return

    setChecked(true)
    setMessage(
      `${option.correct ? 'Correct.' : 'Not quite.'} ${option.feedback} ${question.explanation}`.trim(),
    )
  }

  function retry(): void {
    setSelected(null)
    setChecked(false)
    setMessage('Choose an answer and check again.')
    window.requestAnimationFrame(() => {
      const input = questionRef.current?.querySelector<HTMLInputElement>(
        'input[type="radio"]',
      )
      input?.focus()
    })
  }

  function continueWithoutAnswering(): void {
    const index = activeRef.current
    if (index === null) return
    skippedRef.current[index] = true
    activeRef.current = null
    setActiveIndex(null)
    setSelected(null)
    setChecked(false)
    setMessage(`Checkpoint ${index + 1} skipped without answering.`)
    resumePlayback(checkpoints[index])
  }

  function continueVideo(): void {
    const index = activeRef.current
    if (index === null) return

    answeredRef.current[index] = true
    const nextAnswered = [...answeredRef.current]
    setAnswered(nextAnswered)

    activeRef.current = null
    setActiveIndex(null)
    setSelected(null)
    setChecked(false)

    const remaining = nextAnswered.filter((value) => !value).length
    setMessage(
      remaining === 0
        ? 'All checkpoints answered.'
        : `${nextAnswered.filter(Boolean).length} of ${checkpoints.length} checkpoints answered.`,
    )
    if (remaining === 0 && !completedRef.current) {
      completedRef.current = true
      onComplete?.()
    }

    resumePlayback(checkpoints[index])
  }

  async function jumpToCheckpoint(index: number): Promise<void> {
    const player = playerRef.current
    if (!player) return
    const checkpoint = checkpoints[index]
    const isAnswered = answeredRef.current[index]
    navigatingRef.current = true
    try {
      if (!isAnswered) openCheckpoint(index)
      await player.seek(checkpoint.at)
      lastPositionRef.current = checkpoint.at
      if (isAnswered) {
        resumePlayback(checkpoint)
        setMessage(
          `Jumped to checkpoint ${index + 1} at ${formatTime(checkpoint.at)}.`,
        )
      } else {
        setMessage(
          `Checkpoint ${index + 1} of ${checkpoints.length} at ${formatTime(checkpoint.at)}.`,
        )
      }
    } catch {
      // The fallback list below the video remains available.
    } finally {
      navigatingRef.current = false
    }
  }

  return (
    <figure className="mt-8 max-w-3xl">
      <div className="relative aspect-video w-full overflow-hidden border border-rule bg-paper">
        <iframe
          ref={iframeRef}
          src={hasCheckpoints ? interactiveSrc(block.src) : block.src}
          title={block.title}
          loading={hasCheckpoints ? 'eager' : 'lazy'}
          allow="fullscreen"
          allowFullScreen
          sandbox="allow-same-origin allow-scripts allow-popups allow-forms"
          className="h-full w-full border-0"
        />
      </div>

      {hasCheckpoints && !apiFailed && (
        <CheckpointRail
          checkpoints={checkpoints}
          duration={duration}
          activeIndex={activeIndex}
          answered={answered}
          complete={complete}
          answeredCount={answeredCount}
          onJump={(index) => void jumpToCheckpoint(index)}
        />
      )}

      <figcaption className="mt-2 text-sm leading-relaxed text-muted">
        {block.title}
      </figcaption>

      {activeQuestion && activeIndex !== null && (
        <div
          ref={questionRef}
          role="region"
          aria-labelledby={questionTitleId}
          tabIndex={-1}
          className="mt-4 border-2 border-brand bg-paper p-4 shadow-sm sm:p-5"
        >
          <div className="flex items-baseline justify-between gap-3">
            <p className="rdm-label text-brand">
              Checkpoint {activeIndex + 1} of {checkpoints.length}
            </p>
            <span className="font-mono text-xs text-muted">
              {formatTime(activeQuestion.at)}
            </span>
          </div>
          <h3
            id={questionTitleId}
            className="mt-2 text-base font-bold leading-snug sm:text-lg"
          >
            {activeQuestion.prompt}
          </h3>

          <fieldset className="mt-3 space-y-2" disabled={checked}>
            <legend className="sr-only">Choose the best answer</legend>
            {optionOrders[activeIndex].map((optionIndex) => {
              const option = activeQuestion.options[optionIndex]
              if (!option) return null
              const inputId = `${baseId}-${activeIndex}-${optionIndex}`
              const isSelected = selected === optionIndex
              const showCorrect = checked && option.correct
              const showWrong = checked && isSelected && !option.correct
              return (
                <label
                  key={optionIndex}
                  htmlFor={inputId}
                  className={cn(
                    'flex items-start gap-2.5 border px-3 py-2 text-sm leading-snug transition',
                    checked
                      ? 'cursor-default'
                      : 'cursor-pointer hover:border-brand hover:bg-wash',
                    showCorrect
                      ? 'border-success bg-wash'
                      : showWrong
                        ? 'border-danger bg-wash'
                        : isSelected
                          ? 'border-brand bg-wash'
                          : 'border-rule',
                  )}
                >
                  <input
                    id={inputId}
                    type="radio"
                    name={`${baseId}-${activeIndex}`}
                    value={optionIndex}
                    checked={isSelected}
                    disabled={checked}
                    onChange={() => {
                      setSelected(optionIndex)
                      setChecked(false)
                    }}
                    className={cn(
                      'mt-0.5 h-4 w-4 shrink-0 accent-[var(--rdm-purple)]',
                      checked ? 'cursor-default' : 'cursor-pointer',
                    )}
                  />
                  <span>{option.text}</span>
                </label>
              )
            })}
          </fieldset>

          {checked && selectedOption && (
            <div
              role="status"
              className={cn(
                'mt-3 border-l-4 bg-paper px-3 py-2 text-sm leading-relaxed',
                selectedOption.correct ? 'border-success' : 'border-danger',
              )}
            >
              <p
                className={cn(
                  'font-bold',
                  selectedOption.correct ? 'text-success' : 'text-danger',
                )}
              >
                {selectedOption.correct ? 'Best answer' : 'Not quite yet'}
              </p>
              {selectedOption.feedback && (
                <p className="mt-1 text-muted">{selectedOption.feedback}</p>
              )}
              {activeQuestion.explanation && (
                <p className="mt-1 text-muted">
                  {activeQuestion.explanation}
                </p>
              )}
            </div>
          )}

          <div className="mt-4 flex flex-wrap items-center gap-2">
            {!checked ? (
              <>
                <button
                  type="button"
                  onClick={checkAnswer}
                  disabled={selected === null}
                  className="btn btn-primary"
                >
                  Check answer
                </button>
                <span className="text-xs text-muted">
                  {selected === null
                    ? 'Choose one answer.'
                    : 'Ready to check.'}
                </span>
                <button
                  type="button"
                  onClick={continueWithoutAnswering}
                  className="ml-auto cursor-pointer text-xs font-bold text-muted underline decoration-1 underline-offset-2 transition hover:text-brand"
                >
                  Continue without answering
                </button>
              </>
            ) : (
              <>
                {!selectedOption?.correct && (
                  <button
                    type="button"
                    onClick={retry}
                    className="btn btn-outline"
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    Try again
                  </button>
                )}
                <button
                  type="button"
                  onClick={continueVideo}
                  className="btn btn-primary"
                >
                  {selectedOption?.correct
                    ? 'Continue watching'
                    : 'Continue anyway'}
                </button>
              </>
            )}
          </div>
        </div>
      )}

      {hasCheckpoints && (
        <StaticCheckpoints
          checkpoints={checkpoints}
          title={block.title}
          open={apiFailed}
        />
      )}

      <p className="sr-only" role="status" aria-live="polite">
        {message}
      </p>
    </figure>
  )
}

function CheckpointRail({
  checkpoints,
  duration,
  activeIndex,
  answered,
  complete,
  answeredCount,
  onJump,
}: {
  checkpoints: VideoCheckpoint[]
  duration: number | null
  activeIndex: number | null
  answered: boolean[]
  complete: boolean
  answeredCount: number
  onJump: (index: number) => void
}) {
  function stateLabel(index: number): string {
    if (answered[index]) return 'answered'
    if (activeIndex === index) return 'current question'
    return 'not answered'
  }

  const fallbackDuration = Math.max(
    checkpoints[checkpoints.length - 1]?.at ?? 1,
    1,
  )
  const trackDuration = duration && duration > 0 ? duration : fallbackDuration

  return (
    <div className="print-hide border border-t-0 border-rule bg-paper px-3 py-2.5">
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
        <p className="rdm-label text-brand">Video checkpoints</p>
        {complete ? (
          <p className="inline-flex items-center gap-1 text-xs font-bold text-success">
            <Check className="h-3.5 w-3.5" aria-hidden="true" />
            All checkpoints answered
          </p>
        ) : (
          <p className="text-xs text-muted">
            {answeredCount} of {checkpoints.length} answered
          </p>
        )}
      </div>

      <div className="relative mx-3 mt-3">
        <div className="relative h-1 w-full bg-rule">
            {checkpoints.map((checkpoint, index) => {
              const pct = Math.max(
                0,
                Math.min(100, (checkpoint.at / trackDuration) * 100),
              )
              const isCurrent = activeIndex === index
              const isAnswered = answered[index]
              return (
                <button
                  key={index}
                  type="button"
                  onClick={() => onJump(index)}
                  aria-label={`Checkpoint ${index + 1} at ${formatTime(checkpoint.at)} — ${stateLabel(index)}`}
                  aria-current={isCurrent ? 'true' : undefined}
                  title={`Checkpoint ${index + 1} at ${formatTime(checkpoint.at)}`}
                  style={{ left: `${pct}%` }}
                  className="group absolute top-1/2 flex h-6 w-6 -translate-x-1/2 -translate-y-1/2 cursor-pointer items-center justify-center"
                >
                  <span
                    className={cn(
                      'flex h-4 w-4 items-center justify-center rounded-full border-2 transition',
                      isAnswered
                        ? 'border-brand bg-brand text-paper'
                        : isCurrent
                          ? 'border-brand bg-brand text-paper ring-2 ring-brand/30'
                          : 'border-muted bg-paper text-transparent group-enabled:group-hover:border-brand',
                    )}
                  >
                    {isAnswered ? (
                      <Check className="h-2.5 w-2.5" aria-hidden="true" />
                    ) : (
                      <span
                        className={cn(
                          'h-1.5 w-1.5 rounded-full',
                          isCurrent ? 'bg-paper' : 'bg-transparent',
                        )}
                        aria-hidden="true"
                      />
                    )}
                  </span>
                </button>
              )
            })}
          </div>
          <div className="pointer-events-none relative mt-4 h-4">
            {checkpoints.map((checkpoint, index) => {
              const pct = Math.max(
                0,
                Math.min(100, (checkpoint.at / trackDuration) * 100),
              )
              const labelAlign =
                pct > 88
                  ? '-translate-x-full'
                  : pct < 12
                    ? 'translate-x-0'
                    : '-translate-x-1/2'
              return (
                <span
                  key={index}
                  aria-hidden="true"
                  style={{ left: `${pct}%` }}
                  className={cn(
                    'pointer-events-none absolute top-0 select-none font-mono text-[10px] leading-none',
                    labelAlign,
                    activeIndex === index
                      ? 'font-bold text-brand'
                      : answered[index]
                        ? 'text-success'
                        : 'text-muted',
                  )}
                >
                  {formatTime(checkpoint.at)}
                </span>
              )
            })}
          </div>
        </div>
    </div>
  )
}

function StaticCheckpoints({
  checkpoints,
  title,
  open,
}: {
  checkpoints: VideoCheckpoint[]
  title: string
  open: boolean
}) {
  return (
    <>
      <details
        open={open}
        className="group print-hide mt-4 border border-rule bg-paper"
      >
        <summary className="flex cursor-pointer list-none items-center gap-1.5 px-4 py-3 text-xs font-bold uppercase tracking-[0.06em] text-muted transition hover:text-brand [&::-webkit-details-marker]:hidden">
          <ChevronRight
            className="h-3.5 w-3.5 text-brand transition-transform group-open:rotate-90"
            aria-hidden="true"
          />
          Questions in this video ({checkpoints.length})
        </summary>
        <div className="border-t border-rule p-4">
          <StaticCheckpointList checkpoints={checkpoints} />
        </div>
      </details>

      <section
        className="mt-4 hidden print:block"
        aria-label={`Questions in ${title}`}
      >
        <h3 className="rdm-label text-brand">Questions in this video</h3>
        <StaticCheckpointList checkpoints={checkpoints} />
      </section>
    </>
  )
}

function StaticCheckpointList({
  checkpoints,
}: {
  checkpoints: VideoCheckpoint[]
}) {
  return (
    <ol className="space-y-4">
      {checkpoints.map((checkpoint, index) => (
        <li key={index} className="border border-rule p-4">
          <p className="font-mono text-xs text-muted">
            {formatTime(checkpoint.at)}
          </p>
          <p className="mt-1 text-sm font-bold leading-snug">
            {checkpoint.prompt}
          </p>
          <ol className="mt-2 space-y-1 text-sm">
            {checkpoint.options.map((option, optionIndex) => (
              <li key={optionIndex} className="flex gap-2">
                <span className="font-mono text-xs text-muted">
                  {String.fromCharCode(65 + optionIndex)}.
                </span>
                <span>{option.text}</span>
              </li>
            ))}
          </ol>
          <details className="mt-2 text-sm">
            <summary className="cursor-pointer text-xs font-bold uppercase tracking-[0.06em] text-brand">
              Show answer and explanation
            </summary>
            <div className="mt-2 space-y-1 text-muted">
              {checkpoint.options
                .filter((option) => option.correct)
                .map((option, optionIndex) => (
                  <p key={optionIndex}>
                    <span className="font-bold text-success">Best answer:</span>{' '}
                    {option.text} {option.feedback}
                  </p>
                ))}
              {checkpoint.explanation && <p>{checkpoint.explanation}</p>}
            </div>
          </details>
        </li>
      ))}
    </ol>
  )
}
