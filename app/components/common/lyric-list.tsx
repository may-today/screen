import { useStore } from '@nanostores/react'
import { useLayoutEffect, useRef } from 'react'
import { ListButton } from '~/components/common/list-button'
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from '~/components/ui/empty'
import { triggerAction } from '~/lib/coreState'
import { parseTime } from '~/lib/time'
import { cn } from '~/lib/utils'
import { $currentLyricIndex } from '~/stores/coreState'
import { $currentTimelineData } from '~/stores/data'

export function LyricList({ className }: { className?: string }) {
  const timeline = useStore($currentTimelineData)
  const currentLyricIndex = useStore($currentLyricIndex)
  const scrollRef = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    scrollRef.current?.scrollTo(0, 0)
  }, [timeline])

  if (timeline.length === 0) {
    return (
      <Empty className={cn('min-h-0', className)}>
        <EmptyHeader>
          <EmptyTitle>还没有歌词</EmptyTitle>
          <EmptyDescription>选好歌曲后，歌词会显示在这里</EmptyDescription>
        </EmptyHeader>
      </Empty>
    )
  }

  return (
    <div ref={scrollRef} aria-label="歌词" role="group" className={cn('min-h-0 overflow-y-auto p-2', className)}>
      {timeline.map((line) => (
        <ListButton
          key={line.index}
          active={line.index === currentLyricIndex}
          className="items-baseline"
          onClick={() => triggerAction({ type: 'set_lyric_index', payload: line.index })}
        >
          {line.startTime >= 0 && (
            <span className="shrink-0 text-xs text-muted-foreground tabular-nums">{parseTime(line.startTime)}</span>
          )}
          <span className={cn('flex-1', line.data.isHighlight && 'text-highlight')}>{line.data.text}</span>
        </ListButton>
      ))}
    </div>
  )
}
