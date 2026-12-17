/**
 * Minimal client for the PeerTube embed JavaScript API.
 *
 * A PeerTube embed URL with `?api=1` exposes a small RPC API over postMessage
 * (see https://docs.joinpeertube.org/api/embed-player). The protocol uses
 * scope-prefixed method names, a publish handshake and request ids. This file
 * implements only what the interactive video needs: readiness, play, pause,
 * seek and playback status events.
 */

export type PlaybackState = 'unstarted' | 'playing' | 'paused' | 'ended'

export type PlaybackStatus = {
  position: number
  playbackState: PlaybackState | string
  duration?: string
  volume?: number
}

export type PeerTubePlayer = {
  ready: Promise<void>
  play(): Promise<void>
  pause(): Promise<void>
  seek(seconds: number): Promise<void>
  onPlaybackStatus(handler: (status: PlaybackStatus) => void): () => void
  destroy(): void
}

type RpcMessage = {
  id?: number
  method?: string
  params?: unknown
  result?: unknown
  error?: string
  message?: string
}

type PendingCall = {
  resolve: (value: unknown) => void
  reject: (error: Error) => void
}

const SCOPE = 'peertube'
const READY_TIMEOUT_MS = 10_000
const CALL_TIMEOUT_MS = 5_000

export function createPeerTubePlayer(iframe: HTMLIFrameElement): PeerTubePlayer {
  const target = iframe.contentWindow
  let destroyed = false
  let handshakeComplete = false
  let nextId = 0
  let readySettled = false

  const pending = new Map<number, PendingCall>()
  const queue: string[] = []
  const statusHandlers = new Set<(status: PlaybackStatus) => void>()

  let resolveReady: () => void = () => {}
  let rejectReady: (error: Error) => void = () => {}
  const ready = new Promise<void>((resolve, reject) => {
    resolveReady = resolve
    rejectReady = reject
  })
  // Avoid an unhandled rejection when the component chooses to wait on ready
  // with its own timeout or ignores it after unmounting.
  ready.catch(() => {})

  const readyTimer = window.setTimeout(() => {
    if (readySettled) return
    readySettled = true
    rejectReady(new Error('PeerTube player did not become ready in time.'))
  }, READY_TIMEOUT_MS)

  function settleReady(error?: Error): void {
    if (readySettled) return
    readySettled = true
    window.clearTimeout(readyTimer)
    if (error) rejectReady(error)
    else resolveReady()
  }

  function send(message: RpcMessage, force = false): void {
    if (destroyed || !target) return
    const serialized = JSON.stringify(message)
    if (!force && !handshakeComplete) {
      queue.push(serialized)
      return
    }
    target.postMessage(serialized, '*')
  }

  function flushQueue(): void {
    while (queue.length > 0) {
      const message = queue.shift()
      if (message && target) target.postMessage(message, '*')
    }
  }

  function call<T>(
    method: string,
    params?: unknown,
    timeoutMs = CALL_TIMEOUT_MS,
  ): Promise<T> {
    return new Promise<T>((resolve, reject) => {
      const id = ++nextId
      const timer = window.setTimeout(() => {
        if (!pending.has(id)) return
        pending.delete(id)
        reject(new Error(`PeerTube API call "${method}" timed out.`))
      }, timeoutMs)

      pending.set(id, {
        resolve: (value) => {
          window.clearTimeout(timer)
          resolve(value as T)
        },
        reject: (error) => {
          window.clearTimeout(timer)
          reject(error)
        },
      })

      send({ id, method: `${SCOPE}::${method}`, params })
    })
  }

  function handleMessage(event: MessageEvent): void {
    if (event.source !== target) return
    let message: RpcMessage
    try {
      const raw =
        typeof event.data === 'string' ? JSON.parse(event.data) : event.data
      if (!raw || typeof raw !== 'object') return
      message = raw as RpcMessage
    } catch {
      return
    }

    let method: string | undefined
    if (typeof message.method === 'string') {
      const parts = message.method.split('::')
      if (parts.length === 2) {
        if (parts[0] !== SCOPE) return
        method = parts[1]
      } else {
        method = message.method
      }
    }

    if (method === '__ready') {
      const params = (message.params ?? {}) as {
        type?: string
        publish?: unknown
      }
      if (params.type === 'publish-request') {
        send(
          {
            method: `${SCOPE}::__ready`,
            params: { type: 'publish-reply', publish: [] },
          },
          true,
        )
      }
      if (!handshakeComplete) {
        handshakeComplete = true
        flushQueue()
      }
      return
    }

    if (method === 'ready') {
      // PeerTube sends `ready` as a notification (without an id) once the
      // embed has loaded and is ready to accept API calls.
      if (message.params === true) settleReady()
      if (typeof message.id === 'number') send({ id: message.id }, true)
      return
    }

    if (method !== undefined) {
      if (typeof message.id === 'number') {
        send(
          {
            id: message.id,
            error: 'method_not_found',
            message: `No method "${method}" is bound by the page.`,
          },
          true,
        )
        return
      }

      if (method === 'playbackStatusUpdate' && message.params) {
        const status = message.params as PlaybackStatus
        for (const handler of statusHandlers) handler(status)
      }
      return
    }

    if (typeof message.id === 'number') {
      const entry = pending.get(message.id)
      if (!entry) return
      pending.delete(message.id)
      if (typeof message.error === 'string') {
        entry.reject(new Error(message.message || message.error))
      } else {
        entry.resolve(message.result)
      }
    }
  }

  window.addEventListener('message', handleMessage)

  call<boolean>('isReady', undefined, READY_TIMEOUT_MS)
    .then((isReady) => {
      // An early `false` is normal while the embed is still starting; the
      // player calls the page's `ready` method once it is actually ready.
      if (isReady === true) settleReady()
    })
    .catch((error: unknown) => {
      settleReady(
        error instanceof Error ? error : new Error('PeerTube player failed.'),
      )
    })

  return {
    ready,
    async play() {
      await call('play')
    },
    async pause() {
      await call('pause')
    },
    async seek(seconds: number) {
      await call('seek', seconds)
    },
    onPlaybackStatus(handler) {
      statusHandlers.add(handler)
      return () => {
        statusHandlers.delete(handler)
      }
    },
    destroy() {
      if (destroyed) return
      destroyed = true
      window.clearTimeout(readyTimer)
      window.removeEventListener('message', handleMessage)
      for (const entry of pending.values()) {
        entry.reject(new Error('PeerTube player was destroyed.'))
      }
      pending.clear()
      statusHandlers.clear()
      queue.length = 0
      if (!readySettled) {
        readySettled = true
        rejectReady(new Error('PeerTube player was destroyed.'))
      }
    },
  }
}
