import type { MiloPage } from '../data/schema'
import { ChainBlock } from './ChainBlock'
import { Markdown } from './Markdown'
import { QuizBlock } from './QuizBlock'
import { VideoBlock } from './VideoBlock'
import { WeatherAppBlock } from './WeatherAppBlock'

export function PageBlocks({
  page,
  onQuizComplete,
}: {
  page: MiloPage
  onQuizComplete?: () => void
}) {
  if (page.blocks.length === 0) return null

  return (
    <>
      {page.blocks.map((block, index) => {
        switch (block.type) {
          case 'markdown':
            return (
              <div key={index} className="mt-8 max-w-2xl">
                <Markdown>{block.content}</Markdown>
              </div>
            )
          case 'video':
            return <VideoBlock key={index} block={block} />
          case 'weather-app':
            return <WeatherAppBlock key={index} block={block} />
          case 'quiz':
            return (
              <QuizBlock
                key={index}
                block={block}
                onComplete={onQuizComplete}
              />
            )
          case 'chain':
            return <ChainBlock key={index} block={block} />
          default:
            return null
        }
      })}
    </>
  )
}
