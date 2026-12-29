import { atom, computed } from 'nanostores'
import type { DeviceRole, Setlist, SongMeta } from '~/types'

export const $deviceRole = atom<DeviceRole>('screen')
export const $setlist = atom<Setlist>({ id: '', updatedAt: 0, items: [] })
/** 最近一次从歌单选中的条目。中途插播歌单外的歌时保持不变，“下一首”仍接着原来的顺序 */
export const $setlistItemId = atom<string | null>(null)
/** 歌单（含完整歌词）是否已写入本机存储 */
export const $setlistSaved = atom(true)

/** 下一首在歌单中的位置，唱完最后一首后等于歌单长度 */
export const $nextSetlistIndex = computed(
  [$setlist, $setlistItemId],
  ({ items }, itemId) => items.findIndex((item) => item.id === itemId) + 1
)

/** 不同曲库里有同名同 slug 的歌，用专辑区分 */
export const isSameSong = (a: Pick<SongMeta, 'slug' | 'meta'>, b: Pick<SongMeta, 'slug' | 'meta'>) =>
  a.slug === b.slug && a.meta?.album === b.meta?.album

export const setSetlistItemId = (id: string | null) => {
  $setlistItemId.set(id)
  sessionStorage.setItem('setlistItemId', id ?? '')
}

const shouldAccept = (current: Setlist, incoming: Setlist & { from: DeviceRole }) => {
  if (incoming.id === current.id) return incoming.updatedAt > current.updatedAt
  if (!incoming.items.length) return false
  // 两份不同的歌单以遥控器为准：屏幕换成遥控器的，遥控器已有的歌单不会被别的设备换掉
  return !current.items.length || (incoming.from === 'controller' && $deviceRole.get() === 'screen')
}

export const applySetlist = (incoming: Setlist & { from: DeviceRole }) => {
  const current = $setlist.get()
  if (!shouldAccept(current, incoming)) return
  const { id, updatedAt, items } = incoming
  // 正在唱的条目被移出时退到它前面还在的那一首，“下一首”才不会回到开头
  const kept = new Set(items.map((item) => item.id))
  const position = current.items.findIndex((item) => item.id === $setlistItemId.get())
  const previous = current.items.slice(0, position + 1).filter((item) => kept.has(item.id)).at(-1)
  if (previous) setSetlistItemId(previous.id)
  $setlist.set({ id, updatedAt, items })
  try {
    localStorage.setItem('setlist', JSON.stringify($setlist.get()))
    $setlistSaved.set(true)
  } catch {
    $setlistSaved.set(false)
  }
}

export const loadSetlist = () => {
  $setlistItemId.set(sessionStorage.getItem('setlistItemId') || null)
  try {
    const saved = JSON.parse(localStorage.getItem('setlist') ?? 'null') as Setlist | null
    if (saved) $setlist.set(saved)
  } catch {}
}
