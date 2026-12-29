import { useStore } from '@nanostores/react'
import { useEffect, useLayoutEffect, useRef } from 'react'
import { ListButton } from '~/components/common/list-button'
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from '~/components/ui/empty'
import { triggerAction } from '~/lib/coreState'
import { parseTime } from '~/lib/time'
import { cn } from '~/lib/utils'
import { $currentLyricIndex } from '~/stores/coreState'
import { $currentTimelineData } from '~/stores/data'

/** 手动滑动列表后，这段时间内不自动跟随，免得正要点的句子被移走 */
const browsingPause = 5000

const centerLine = (list: HTMLElement, index: number, behavior: ScrollBehavior) => {
  const line = list.children[index] as HTMLElement | undefined
  const lineBox = line?.getBoundingClientRect()
  const listBox = list.getBoundingClientRect()
  const top = lineBox ? list.scrollTop + lineBox.top - listBox.top - (listBox.height - lineBox.height) / 2 : 0
  list.scrollTo({ top, behavior })
}

export function LyricList({ className }: { className?: string }) {
  const timeline = useStore($currentTimelineData)
  const currentLyricIndex = useStore($currentLyricIndex)
  const scrollRef = useRef<HTMLDivElement>(null)

  const browsedAt = useRef(0)
  const pauseFollowing = () => {
    browsedAt.current = Date.now()
  }

  useLayoutEffect(() => {
    browsedAt.current = 0
    scrollRef.current?.scrollTo(0, 0)
  }, [timeline])

  useEffect(() => {
    const list = scrollRef.current
    if (!list) return
    if (Date.now() - browsedAt.current > browsingPause) centerLine(list, currentLyricIndex, 'smooth')
  }, [timeline, currentLyricIndex])

  // 屏幕端的控制面板打开时，列表从隐藏变为可见，直接定位到当前句
  useEffect(() => {
    const list = scrollRef.current
    if (!list) return
    const observer = new ResizeObserver(() => centerLine(list, $currentLyricIndex.get(), 'instant'))
    observer.observe(list)
    return () => observer.disconnect()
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
    <div
      ref={scrollRef}
      aria-label="歌词"
      role="group"
      className={cn('min-h-0 overflow-y-auto p-2', className)}
      onWheel={pauseFollowing}
      onTouchMove={pauseFollowing}
    >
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
