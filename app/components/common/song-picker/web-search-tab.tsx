import { RiSearchLine } from '@remixicon/react'
import { type KeyboardEvent, useEffect, useState } from 'react'
import { SetlistToggle } from '~/components/common/song-picker/setlist-toggle'
import { SongRow } from '~/components/common/song-picker/song-row'
import { Empty, EmptyDescription } from '~/components/ui/empty'
import { InputGroup, InputGroupAddon, InputGroupInput } from '~/components/ui/input-group'
import { Spinner } from '~/components/ui/spinner'
import { toast } from '~/components/ui/toast'
import { parseRawLRCFile } from '~/lib/lyric'
import { addToSetlist, switchSong } from '~/lib/prompter'
import { getLyricBySongId, getTrackListByKeyword, type WebSearchTrackItem } from '~/lib/singleTrack'
import { parseTime } from '~/lib/time'
import type { SongDetail } from '~/types'

export function WebSearchTab({
  keyword,
  onKeywordChange,
}: {
  keyword: string
  onKeywordChange: (keyword: string) => void
}) {
  const [trackList, setTrackList] = useState<WebSearchTrackItem[]>([])
  const [emptyText, setEmptyText] = useState('')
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
      setEmptyText(list ? '没有找到' : '搜索失败')
      setIsSearching(false)
    }, 1000)
    return () => {
      stale = true
      clearTimeout(timer)
      setIsSearching(false)
    }
  }, [keyword])

  const handleKeywordChange = (value: string) => {
    onKeywordChange(value)
    setEmptyText('')
    if (!value) setTrackList([])
  }

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Escape' && keyword) {
      // 只清空搜索，不关闭面板
      e.preventDefault()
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
    switchSong(detail)
    handleKeywordChange('')
  }

  return (
    <>
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain [scrollbar-width:none]">
        {trackList.map((song) => (
          <SongRow
            key={song.id}
            className="flex-col items-start justify-center gap-0.5"
            onClick={() => handleSelect(song)}
            action={
              <SetlistToggle
                song={{ title: song.song_name, slug: song.id, meta: {} }}
                disabled={isDownloading}
                onAdd={() => handleAdd(song)}
              />
            }
          >
            {song.song_name}
            <span className="text-xs text-muted-foreground tabular-nums">
              {[song.artist, song.album_name, parseTime(song.duration)].filter(Boolean).join(' · ')}
            </span>
          </SongRow>
        ))}
        {!trackList.length && emptyText && !isSearching && (
          <Empty className="h-full">
            <EmptyDescription>{emptyText}</EmptyDescription>
          </Empty>
        )}
      </div>
      <div className="border-t p-3 pb-2">
        <InputGroup>
          <InputGroupAddon>
            <RiSearchLine />
          </InputGroupAddon>
          <InputGroupInput
            aria-label="搜索网络歌词"
            placeholder="歌名"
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
