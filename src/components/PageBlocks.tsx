import type { MiloPage } from '../data/schema'
import { ChainBlock } from './ChainBlock'
import { Markdown } from './Markdown'
import { QuizBlock } from './QuizBlock'
import { VideoBlock } from './VideoBlock'
import { WeatherAppBlock } from './WeatherAppBlock'

export function PageBlocks({
  page,
  onComplete,
}: {
  page: MiloPage
  onComplete?: () => void
}) {
  if (page.blocks.length === 0) return null

  return (
    <>
      {page.blocks.map((block, index) => {
        const key = `${page.slug}-${index}`
        switch (block.type) {
          case 'markdown':
            return (
              <div key={key} className="mt-8 max-w-2xl">
                <Markdown>{block.content}</Markdown>
              </div>
            )
          case 'video':
            return (
              <VideoBlock
                key={key}
                block={block}
                onComplete={onComplete}
              />
            )
          case 'weather-app':
            return <WeatherAppBlock key={key} block={block} />
          case 'quiz':
            return <QuizBlock key={key} block={block} onComplete={onComplete} />
          case 'chain':
            return <ChainBlock key={key} block={block} />
          default:
            return null
        }
      })}
    </>
  )
}
