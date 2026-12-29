import { RiSearchLine } from '@remixicon/react'
import { type KeyboardEvent, useEffect, useState } from 'react'
import { ListButton } from '~/components/common/list-button'
import { SetlistToggle } from '~/components/common/song-picker/setlist-toggle'
import { InputGroup, InputGroupAddon, InputGroupInput } from '~/components/ui/input-group'
import { Spinner } from '~/components/ui/spinner'
import { toast } from '~/components/ui/toast'
import { triggerAction } from '~/lib/coreState'
import { parseRawLRCFile } from '~/lib/lyric'
import { addToSetlist } from '~/lib/prompter'
import { getLyricBySongId, getTrackListByKeyword, type WebSearchTrackItem } from '~/lib/singleTrack'
import { parseTime } from '~/lib/time'
import { $sidebarOpen } from '~/stores/ui'
import type { SongDetail } from '~/types'

export function WebSearchTab() {
  const [keyword, setKeyword] = useState('')
  const [trackList, setTrackList] = useState<WebSearchTrackItem[]>([])
  const [isSearching, setIsSearching] = useState(false)
  const [isDownloading, setIsDownloading] = useState(false)

  useEffect(() => {
    if (!keyword) return
    let stale = false
    const timer = setTimeout(async () => {
      setIsSearching(true)
      const list = await getTrackListByKeyword(keyword).catch(() => null)
      if (stale) return
      setTrackList(list ?? [])
      setIsSearching(false)
    }, 1000)
    return () => {
      stale = true
      clearTimeout(timer)
      setIsSearching(false)
    }
  }, [keyword])

  const handleKeywordChange = (value: string) => {
    setKeyword(value)
    if (!value) setTrackList([])
  }

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Escape' && keyword) {
      e.stopPropagation()
      handleKeywordChange('')
    } else if (e.key === 'Enter') {
      e.currentTarget.blur()
    }
  }

  const download = async (song: WebSearchTrackItem) => {
    setIsDownloading(true)
    const lyricText = await getLyricBySongId(song.id).catch(() => null)
    setIsDownloading(false)
    if (!lyricText) {
      toast.error('下载失败', { description: '获取不到该歌曲的歌词' })
      return null
    }
    const detail: SongDetail = {
      title: song.song_name,
      slug: song.id,
      index: '',
      meta: {
        artist: song.artist,
      },
      detail: parseRawLRCFile(lyricText),
    }
    return detail
  }

  const handleAdd = async (song: WebSearchTrackItem) => {
    const detail = await download(song)
    if (detail) addToSetlist([detail])
  }

  const handleSelect = async (song: WebSearchTrackItem) => {
    const detail = await download(song)
    if (!detail) return
    triggerAction({ type: 'set_single_track', payload: detail })
    handleKeywordChange('')
    $sidebarOpen.set(false)
  }

  return (
    <>
      <div className="min-h-0 flex-1 overflow-y-auto p-2">
        {trackList.map((song) => (
          <div key={song.id} className="flex items-center">
            <ListButton className="min-w-0 flex-1 flex-col items-start gap-0.5" onClick={() => handleSelect(song)}>
              <span>
                {song.song_name}{' '}
                <span className="text-xs font-normal text-muted-foreground tabular-nums">
                  {parseTime(song.duration)}
                </span>
              </span>
              <span className="text-xs font-normal text-highlight/60">{song.artist}</span>
              <span className="text-xs font-normal text-muted-foreground">{song.album_name}</span>
            </ListButton>
            <SetlistToggle
              song={{ title: song.song_name, slug: song.id, meta: {} }}
              disabled={isDownloading}
              onAdd={() => handleAdd(song)}
            />
          </div>
        ))}
      </div>
      <div className="p-2">
        <InputGroup>
          <InputGroupAddon>
            <RiSearchLine />
          </InputGroupAddon>
          <InputGroupInput
            aria-label="搜索网络歌词"
            placeholder="输入歌名搜索网络歌词"
            value={keyword}
            onChange={(e) => handleKeywordChange(e.target.value)}
            onKeyDown={handleKeyDown}
          />
          {(isSearching || isDownloading) && (
            <InputGroupAddon align="inline-end">
              <Spinner aria-label="加载中" />
            </InputGroupAddon>
          )}
        </InputGroup>
      </div>
    </>
  )
}
