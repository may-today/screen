import { useStore } from '@nanostores/react'
import { RiArrowDownLine, RiArrowUpLine, RiDeleteBinLine, RiListOrdered2 } from '@remixicon/react'
import { useState } from 'react'
import { ListButton } from '~/components/common/list-button'
import { Button } from '~/components/ui/button'
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from '~/components/ui/empty'
import { toast } from '~/components/ui/toast'
import { clearSetlist, moveSetlistItem, playSetlistItem, removeFromSetlist } from '~/lib/prompter'
import { $setlist, $setlistItemId, $setlistSaved } from '~/stores/setlist'
import { $sidebarOpen } from '~/stores/ui'
import type { SetlistItem } from '~/types'

export function SetlistTab() {
  const { items } = useStore($setlist)
  const currentItemId = useStore($setlistItemId)
  const saved = useStore($setlistSaved)
  // 平时点歌名就切歌；排序和移出只在编排时出现，避免演出中误触
  const [editing, setEditing] = useState(false)

  const handleSelect = (item: SetlistItem) => {
    playSetlistItem(item)
    $sidebarOpen.set(false)
  }

  const handleClear = () => {
    const undo = clearSetlist()
    setEditing(false)
    toast('已清空歌单', { action: { label: '撤销', onAction: undo } })
  }

  if (!items.length) {
    return (
      <Empty className="min-h-0">
        <EmptyHeader>
          <EmptyTitle>还没有演出歌单</EmptyTitle>
          <EmptyDescription>在曲库、网络搜索或收藏里把歌加入歌单，演出时按顺序切到下一首</EmptyDescription>
        </EmptyHeader>
      </Empty>
    )
  }

  return (
    <>
      <div className="min-h-0 flex-1 overflow-y-auto p-2">
        {items.map((item, index) => (
          <div key={item.id} className="flex items-center">
            <ListButton
              active={item.id === currentItemId}
              disabled={editing}
              className="min-w-0 flex-1 disabled:opacity-100"
              onClick={() => handleSelect(item)}
            >
              <span className="w-6 text-muted-foreground tabular-nums">{index + 1}</span>
              <span className="min-w-0 flex-1">
                {item.song.title}{' '}
                <span className="text-xs font-normal text-muted-foreground">
                  {item.song.meta?.artist || item.song.meta?.album}
                </span>
              </span>
            </ListButton>
            {editing && (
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
                  disabled={index === items.length - 1}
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
            )}
          </div>
        ))}
      </div>
      <div className="flex items-center gap-1 p-2 pl-4">
        {saved ? (
          <span className="flex-1 text-sm text-muted-foreground">{items.length} 首 · 歌词已存到本机</span>
        ) : (
          <span role="alert" className="flex-1 text-sm text-destructive">
            本机存储已满，刷新后歌单会丢失
          </span>
        )}
        {editing && (
          <Button variant="destructive" onClick={handleClear}>
            清空
          </Button>
        )}
        <Button variant={editing ? 'default' : 'ghost'} onClick={() => setEditing(!editing)}>
          {!editing && <RiListOrdered2 data-icon="inline-start" />}
          {editing ? '完成' : '编排'}
        </Button>
      </div>
    </>
  )
}
