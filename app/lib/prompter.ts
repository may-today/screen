import { toast } from '~/components/ui/toast'
import { sendTo } from '~/lib/connect'
import { triggerAction } from '~/lib/coreState'
import { $currentLyricIndex, $isTimerRunning } from '~/stores/coreState'
import { $currentSongData } from '~/stores/data'
import { $displayChanges, applyDisplay } from '~/stores/display'
import { $deviceRole, $setlist, $setlistItemId } from '~/stores/setlist'
import { $openPanel } from '~/stores/ui'
import type { DisplayChanges, DisplaySettings, SetlistItem, SongDetail } from '~/types'

const updateSetlist = (items: SetlistItem[]) => {
  const { id, updatedAt } = $setlist.get()
  triggerAction({
    type: 'set_setlist',
    payload: {
      id: id || Math.random().toString(36).slice(2),
      updatedAt: Math.max(Date.now(), updatedAt + 1),
      items,
      from: $deviceRole.get(),
    },
  })
}

export const addToSetlist = (songs: SongDetail[]) => {
  const added = songs.map((song) => ({ id: Math.random().toString(36).slice(2), song }))
  updateSetlist([...$setlist.get().items, ...added])
}

export const removeFromSetlist = (id: string) => {
  updateSetlist($setlist.get().items.filter((item) => item.id !== id))
}

export const moveSetlistItem = (index: number, offset: -1 | 1) => {
  const items = [...$setlist.get().items]
  items.splice(index + offset, 0, ...items.splice(index, 1))
  updateSetlist(items)
}

/** 清空歌单，返回撤销函数 */
export const clearSetlist = () => {
  const { items } = $setlist.get()
  updateSetlist([])
  return () => updateSetlist(items)
}

/** 换歌或撤下歌曲（null）。误触时可以撤销，回到刚才那首歌的那一句 */
export const switchSong = (song: SongDetail | null, setlistItemId?: string) => {
  const previous = $currentSongData.get()
  const previousItemId = $setlistItemId.get()
  const lineIndex = $currentLyricIndex.get()
  const wasRunning = $isTimerRunning.get()

  // 不带空的 setlistItemId：PeerJS 会把 undefined 发成 null，对方的歌单位置就被清掉了
  if (song) triggerAction({ type: 'set_single_track', payload: song, ...(setlistItemId && { setlistItemId }) })
  else triggerAction({ type: 'set_id', payload: null })
  $openPanel.set(null)
  if (!previous) return

  const undo = () => {
    triggerAction({ type: 'set_single_track', payload: previous, setlistItemId: previousItemId })
    if (lineIndex >= 0) triggerAction({ type: 'set_lyric_index', payload: lineIndex })
    if (wasRunning) triggerAction({ type: 'set_auto_play', payload: true })
  }
  toast(song ? '已切歌' : '已撤下', {
    id: 'switch-song',
    duration: 6000,
    action: { label: '撤销', onAction: undo },
  })
}

export const playSetlistItem = (item: SetlistItem) => switchSong(item.song, item.id)

/** 遥控器上的改动发到所有屏幕，屏幕上的改动只影响本机 */
export const updateDisplay = (values: Partial<DisplaySettings>) => {
  const updatedAt = Date.now()
  const changes = Object.fromEntries(
    Object.entries(values).map(([key, value]) => [key, { value, updatedAt }])
  ) as DisplayChanges
  if ($deviceRole.get() === 'controller') triggerAction({ type: 'set_display', payload: { changes, live: true } })
  else applyDisplay(changes, true)
}

/** 接通一台设备时补发歌单；显示设置只由遥控器补发 */
export const pushPrompterState = (to: string) => {
  const setlist = $setlist.get()
  const from = $deviceRole.get()
  if (setlist.id) sendTo(to, { type: 'set_setlist', payload: { ...setlist, from } })
  if (from === 'controller') {
    sendTo(to, { type: 'set_display', payload: { changes: $displayChanges.get(), live: false } })
  }
}
