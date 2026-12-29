import { useStore } from '@nanostores/react'
import { RiArrowDownSLine, RiListOrdered2, RiSearchLine } from '@remixicon/react'
import { type KeyboardEvent, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { IndexNav } from '~/components/common/song-picker/index-nav'
import { SetlistToggle } from '~/components/common/song-picker/setlist-toggle'
import { SongRow } from '~/components/common/song-picker/song-row'
import { Button } from '~/components/ui/button'
import { Empty, EmptyContent, EmptyDescription } from '~/components/ui/empty'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from '~/components/ui/dropdown-menu'
import { InputGroup, InputGroupAddon, InputGroupInput } from '~/components/ui/input-group'
import { Spinner } from '~/components/ui/spinner'
import { triggerAction } from '~/lib/coreState'
import { loadDataset, searchByString } from '~/lib/data'
import { datasetConfig } from '~/lib/dataset'
import { addToSetlist, switchSong } from '~/lib/prompter'
import { cn } from '~/lib/utils'
import { $dataset } from '~/stores/coreState'
import { $allDataDict, $currentSongData, $dataDownloadStatus, $metaGroupList } from '~/stores/data'
import { isSameSong } from '~/stores/setlist'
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

export function LibraryTab({ onSearchWeb }: { onSearchWeb: (keyword: string) => void }) {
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
    switchSong(song)
    setKeyword('')
  }

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Escape' && keyword) {
      // 只清空搜索，不关闭面板
      e.preventDefault()
      setKeyword('')
    } else if (e.key === 'Enter') {
      e.currentTarget.blur()
    }
  }

  const jumpTo = (letter: string) => {
    const list = scrollRef.current!
    const section = Array.from(list.children).find((el) => (el as HTMLElement).dataset.group === letter)
    if (section) list.scrollTop = (section as HTMLElement).offsetTop
  }

  const renderRow = (song: SongDetail, matchLines?: string) => (
    <SongRow
      key={song.slug}
      active={!!currentSong && isSameSong(song, currentSong)}
      className="flex-col items-start justify-center gap-0.5"
      onClick={() => handleSelect(song)}
      action={<SetlistToggle song={song} onAdd={() => addToSetlist([song])} />}
    >
      {song.title}
      {matchLines && <span className="line-clamp-2 text-xs text-muted-foreground">{matchLines}</span>}
    </SongRow>
  )

  const showIndex = !keyword && sortMode === 'name' && groupList.length > 1

  return (
    <>
      <div className="relative min-h-0 flex-1">
        <div
          ref={scrollRef}
          className={cn(
            'relative h-full overflow-y-auto overscroll-contain [scrollbar-width:none]',
            showIndex && 'pr-5'
          )}
        >
          {keyword
            ? searchResult.map((song) => renderRow(song.data, song.matchType === 'lyric' ? song.matchLines : undefined))
            : groupList.map((group) => (
                <section key={group.index} data-group={group.index}>
                  <h3 className="sticky top-0 z-1 -mr-5 border-b border-hairline bg-well px-5 py-1.5 text-xs font-medium text-muted-foreground">
                    {group.index}
                  </h3>
                  {group.list.map((song) => renderRow(allDataDict[song.slug]))}
                </section>
              ))}
          {!metaGroupList.length && <LibraryStatus />}
          {keyword && metaGroupList.length > 0 && !searchResult.length && (
            <Empty className="h-full">
              <EmptyDescription>曲库里没有找到</EmptyDescription>
              <EmptyContent>
                <Button variant="outline" onClick={() => onSearchWeb(keyword)}>
                  到网络上搜
                </Button>
              </EmptyContent>
            </Empty>
          )}
        </div>
        {showIndex && <IndexNav letters={groupList.map((group) => group.index)} onJump={jumpTo} />}
      </div>
      <div className="flex gap-2 border-t p-3 pb-2">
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
        </InputGroup>
        <DatasetMenu />
        <DropdownMenu>
          <DropdownMenuTrigger
            render={<Button variant="outline" size="icon-lg" />}
            aria-label={`排序：${sortModes.find((mode) => mode.value === sortMode)!.label}`}
          >
            <RiListOrdered2 />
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
      </div>
    </>
  )
}

/** 还没有本地缓存时，曲库要等下载完才有内容 */
function LibraryStatus() {
  const status = useStore($dataDownloadStatus)

  if (status === 'error') {
    return (
      <Empty className="h-full">
        <EmptyDescription>曲库下载失败</EmptyDescription>
        <EmptyContent>
          <Button variant="outline" onClick={() => loadDataset($dataset.get())}>
            重试
          </Button>
        </EmptyContent>
      </Empty>
    )
  }
  return (
    <Empty className="h-full">
      <Spinner aria-label="正在下载曲库" />
    </Empty>
  )
}

function DatasetMenu() {
  const dataset = useStore($dataset)

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={<Button variant="outline" size="lg" className="px-2.5 text-[0.8125rem]" />}
        aria-label={`切换曲库，当前${datasetConfig[dataset].name}`}
      >
        {datasetConfig[dataset].name}
        <RiArrowDownSLine data-icon="inline-end" />
      </DropdownMenuTrigger>
      <DropdownMenuContent side="top" align="end" className="w-auto">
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
