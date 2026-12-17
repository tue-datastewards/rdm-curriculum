import type { VideoBlock as VideoBlockData } from '../data/schema'

export function VideoBlock({ block }: { block: VideoBlockData }) {
  return (
    <figure className="mt-8 max-w-3xl">
      <div className="aspect-video w-full overflow-hidden border border-rule bg-paper">
        <iframe
          src={block.src}
          title={block.title}
          loading="lazy"
          allow="fullscreen"
          allowFullScreen
          sandbox="allow-same-origin allow-scripts allow-popups allow-forms"
          className="h-full w-full border-0"
        />
      </div>
      <figcaption className="mt-2 text-sm leading-relaxed text-muted">
        {block.title}
      </figcaption>
    </figure>
  )
}
