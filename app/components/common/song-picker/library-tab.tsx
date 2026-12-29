import { useStore } from '@nanostores/react'
import { RiArrowDownSLine, RiSearchLine, RiSortDesc } from '@remixicon/react'
import { type KeyboardEvent, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { ListButton } from '~/components/common/list-button'
import { SetlistToggle } from '~/components/common/song-picker/setlist-toggle'
import { Button } from '~/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from '~/components/ui/dropdown-menu'
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from '~/components/ui/input-group'
import { triggerAction } from '~/lib/coreState'
import { searchByString } from '~/lib/data'
import { datasetConfig } from '~/lib/dataset'
import { addToSetlist } from '~/lib/prompter'
import { $dataset } from '~/stores/coreState'
import { $allDataDict, $currentSongData, $metaGroupList } from '~/stores/data'
import { isSameSong } from '~/stores/setlist'
import { $sidebarOpen } from '~/stores/ui'
import type { GroupListItem, SongDetail } from '~/types'

type SortMode = 'name' | 'year' | 'album'

const sortModes: { value: SortMode; label: string }[] = [
  { value: 'name', label: '按名称' },
  { value: 'year', label: '按发行时间' },
  { value: 'album', label: '按专辑' },
]

/** 按年份（新的在前）或专辑分组，缺少该信息的歌曲归到最后的“其他” */
const groupSongs = (songs: SongDetail[], mode: 'year' | 'album') => {
  const groups = new Map<string, SongDetail[]>()
  const others: SongDetail[] = []
  songs.forEach((song) => {
    const value = song.meta?.[mode]
    if (!value) {
      others.push(song)
      return
    }
    const key = String(value)
    const list = groups.get(key)
    if (list) list.push(song)
    else groups.set(key, [song])
  })
  const keys = Array.from(groups.keys()).sort()
  if (mode === 'year') keys.reverse()
  const result: GroupListItem[] = keys.map((index) => ({ index, list: groups.get(index)! }))
  if (others.length) result.push({ index: '其他', list: others })
  return result
}

export function LibraryTab() {
  const allDataDict = useStore($allDataDict)
  const metaGroupList = useStore($metaGroupList)
  const currentSong = useStore($currentSongData)
  const [keyword, setKeyword] = useState('')
  const [sortMode, setSortMode] = useState<SortMode>('name')
  const scrollRef = useRef<HTMLDivElement>(null)

  const groupList = useMemo(
    () => (sortMode === 'name' ? metaGroupList : groupSongs(Object.values(allDataDict), sortMode)),
    [sortMode, metaGroupList, allDataDict]
  )
  const searchResult = useMemo(
    () => (keyword ? searchByString(keyword, Object.values(allDataDict)) : []),
    [keyword, allDataDict]
  )

  useLayoutEffect(() => {
    scrollRef.current?.scrollTo(0, 0)
  }, [groupList, keyword])

  // 连同歌词一起发送，之后切换曲库不影响正在唱的歌
  const handleSelect = (song: SongDetail) => {
    triggerAction({ type: 'set_single_track', payload: song })
    $sidebarOpen.set(false)
    setKeyword('')
  }

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Escape' && keyword) {
      e.stopPropagation()
      setKeyword('')
    } else if (e.key === 'Enter') {
      e.currentTarget.blur()
    }
  }

  return (
    <>
      <div ref={scrollRef} className="min-h-0 flex-1 overflow-y-auto p-2">
        {keyword
          ? searchResult.map((song) => (
              <div key={song.slug} className="flex items-center">
                <ListButton
                  active={!!currentSong && isSameSong(song.data, currentSong)}
                  className="min-w-0 flex-1 flex-col items-start gap-0.5"
                  onClick={() => handleSelect(song.data)}
                >
                  <span>{song.data.title}</span>
                  <span className="line-clamp-5 text-xs font-normal text-muted-foreground">{song.matchLines}</span>
                  <span className="line-clamp-5 text-xs font-normal text-highlight/60">{song.highlightLines}</span>
                </ListButton>
                <SetlistToggle song={song.data} onAdd={() => addToSetlist([song.data])} />
              </div>
            ))
          : groupList.map((group) => (
              <section key={group.index}>
                <h2 className="px-3 py-1 text-sm font-medium text-highlight">{group.index}</h2>
                {group.list.map((song) => (
                  <div key={song.slug} className="flex items-center">
                    <ListButton
                      active={!!currentSong && isSameSong(song, currentSong)}
                      className="min-w-0 flex-1"
                      onClick={() => handleSelect(allDataDict[song.slug])}
                    >
                      {song.title}
                    </ListButton>
                    <SetlistToggle song={song} onAdd={() => addToSetlist([allDataDict[song.slug]])} />
                  </div>
                ))}
              </section>
            ))}
      </div>
      <div className="flex gap-2 p-2">
        <DatasetMenu />
        <InputGroup className="flex-1">
          <InputGroupAddon>
            <RiSearchLine />
          </InputGroupAddon>
          <InputGroupInput
            aria-label="搜索曲库"
            placeholder="歌名或歌词"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            onKeyDown={handleKeyDown}
          />
          <InputGroupAddon align="inline-end">
            <DropdownMenu>
              <DropdownMenuTrigger render={<InputGroupButton size="icon-xs" aria-label="排序方式" />}>
                <RiSortDesc className={sortMode === 'name' ? undefined : 'text-highlight'} />
              </DropdownMenuTrigger>
              <DropdownMenuContent side="top" align="end" className="w-auto">
                <DropdownMenuRadioGroup value={sortMode} onValueChange={(value) => setSortMode(value as SortMode)}>
                  {sortModes.map((mode) => (
                    <DropdownMenuRadioItem key={mode.value} value={mode.value} closeOnSelect>
                      {mode.label}
                    </DropdownMenuRadioItem>
                  ))}
                </DropdownMenuRadioGroup>
              </DropdownMenuContent>
            </DropdownMenu>
          </InputGroupAddon>
        </InputGroup>
      </div>
    </>
  )
}

function DatasetMenu() {
  const dataset = useStore($dataset)

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={<Button variant="outline" />}
        aria-label={`切换曲库，当前${datasetConfig[dataset].name}`}
      >
        {datasetConfig[dataset].name}
        <RiArrowDownSLine data-icon="inline-end" />
      </DropdownMenuTrigger>
      <DropdownMenuContent side="top" className="w-auto">
        <DropdownMenuRadioGroup
          value={dataset}
          onValueChange={(value) => triggerAction({ type: 'set_dataset', payload: value })}
        >
          {Object.entries(datasetConfig).map(([key, { name }]) => (
            <DropdownMenuRadioItem key={key} value={key} closeOnSelect>
              {name}曲库
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
