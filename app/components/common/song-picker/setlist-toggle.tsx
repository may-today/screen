import { useStore } from '@nanostores/react'
import { RiCheckLine, RiPlayListAddLine } from '@remixicon/react'
import { Button } from '~/components/ui/button'
import { removeFromSetlist } from '~/lib/prompter'
import { $setlist, isSameSong } from '~/stores/setlist'
import type { SongMeta } from '~/types'

/** 列表行尾的按钮：没在歌单里就加入，已在歌单里就移出 */
export function SetlistToggle({
  song,
  disabled,
  onAdd,
}: {
  song: Pick<SongMeta, 'title' | 'slug' | 'meta'>
  disabled?: boolean
  onAdd: () => void
}) {
  const item = useStore($setlist).items.find((item) => isSameSong(item.song, song))

  return (
    <Button
      variant="ghost"
      size="icon-lg"
      disabled={disabled}
      aria-pressed={!!item}
      aria-label={`${item ? '移出歌单' : '加入歌单'}：${song.title}`}
      onClick={() => (item ? removeFromSetlist(item.id) : onAdd())}
    >
      {item ? <RiCheckLine className="text-success" /> : <RiPlayListAddLine className="text-muted-foreground" />}
    </Button>
  )
}
