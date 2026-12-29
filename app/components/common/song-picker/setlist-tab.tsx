import { useStore } from '@nanostores/react'
import { RiAddLine, RiArrowDownLine, RiArrowUpLine, RiDeleteBinLine } from '@remixicon/react'
import { useState } from 'react'
import { SongRow } from '~/components/common/song-picker/song-row'
import { Button } from '~/components/ui/button'
import { Empty } from '~/components/ui/empty'
import { toast } from '~/components/ui/toast'
import { clearSetlist, moveSetlistItem, playSetlistItem, removeFromSetlist } from '~/lib/prompter'
import { cn } from '~/lib/utils'
import { $setlist, $setlistItemId, $setlistSaved } from '~/stores/setlist'
import type { SetlistItem } from '~/types'

export function SetlistTab({ onFind }: { onFind: () => void }) {
  const { items } = useStore($setlist)
  const currentItemId = useStore($setlistItemId)
  const saved = useStore($setlistSaved)
  // 平时点歌名就切歌；排序和移出只在编排时出现，避免演出中误触
  const [editing, setEditing] = useState(false)

  const handleClear = () => {
    const undo = clearSetlist()
    setEditing(false)
    toast('已清空歌单', { action: { label: '撤销', onAction: undo } })
  }

  if (!items.length) {
    return (
      <Empty className="min-h-0">
        <Button variant="outline" onClick={onFind}>
          <RiAddLine data-icon="inline-start" />
          加歌
        </Button>
      </Empty>
    )
  }

  const currentIndex = items.findIndex((item) => item.id === currentItemId)

  return (
    <>
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain [scrollbar-width:none]">
        {items.map((item, index) => (
          <SongRow
            key={item.id}
            active={index === currentIndex}
            disabled={editing}
            className={cn('disabled:opacity-100', index < currentIndex && 'text-muted-foreground')}
            onClick={() => playSetlistItem(item)}
            action={editing && <EditButtons index={index} count={items.length} item={item} />}
          >
            <span className="w-5 shrink-0 text-[0.8125rem] text-muted-foreground tabular-nums in-aria-[current=true]:text-highlight">
              {index + 1}
            </span>
            {item.song.title}
          </SongRow>
        ))}
      </div>
      <div className="flex items-center gap-2 border-t p-3">
        <span role="alert" className="flex-1 text-destructive">
          {!saved && '本机存储已满，刷新后歌单会丢失'}
        </span>
        {editing && (
          <Button variant="destructive" onClick={handleClear}>
            清空
          </Button>
        )}
        <Button variant="outline" onClick={() => setEditing(!editing)}>
          {editing ? '完成' : '编排'}
        </Button>
      </div>
    </>
  )
}

function EditButtons({ index, count, item }: { index: number; count: number; item: SetlistItem }) {
  return (
    <>
      <Button
        variant="ghost"
        size="icon-lg"
        disabled={index === 0}
        aria-label={`上移：${item.song.title}`}
        onClick={() => moveSetlistItem(index, -1)}
      >
        <RiArrowUpLine />
      </Button>
      <Button
        variant="ghost"
        size="icon-lg"
        disabled={index === count - 1}
        aria-label={`下移：${item.song.title}`}
        onClick={() => moveSetlistItem(index, 1)}
      >
        <RiArrowDownLine />
      </Button>
      <Button
        variant="ghost"
        size="icon-lg"
        aria-label={`移出歌单：${item.song.title}`}
        onClick={() => removeFromSetlist(item.id)}
      >
        <RiDeleteBinLine />
      </Button>
    </>
  )
}
