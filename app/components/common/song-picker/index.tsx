import { useStore } from '@nanostores/react'
import { RiCloseLine, RiHeartFill, RiHeartLine } from '@remixicon/react'
import { type ReactNode, useState } from 'react'
import { FavTab } from './fav-tab'
import { LibraryTab } from './library-tab'
import { SetlistTab } from './setlist-tab'
import { UploadTab } from './upload-tab'
import { WebSearchTab } from './web-search-tab'
import { PanelHeader } from '~/components/common/console'
import { Button } from '~/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '~/components/ui/tabs'
import { switchSong } from '~/lib/prompter'
import { $currentSongData } from '~/stores/data'
import { $favIdList, addFav, removeFav } from '~/stores/favList'

const panelClass = 'flex min-h-0 flex-col'

export function SongPicker({ closeButton }: { closeButton?: ReactNode }) {
  const [tab, setTab] = useState<string | null>('setlist')

  return (
    // keepMounted：切换标签时保留搜索结果、滚动位置和没发送的歌词
    <Tabs value={tab} onValueChange={setTab} className="min-h-0 flex-1 gap-0">
      <PanelHeader>
        <TabsList aria-label="歌曲" className="-ml-2">
          <TabsTrigger value="setlist">歌单</TabsTrigger>
          <TabsTrigger value="find">找歌</TabsTrigger>
        </TabsList>
        <div className="flex-1" />
        {closeButton}
      </PanelHeader>
      <CurrentSong />
      <TabsContent value="setlist" keepMounted className={panelClass}>
        <SetlistTab onFind={() => setTab('find')} />
      </TabsContent>
      <TabsContent value="find" keepMounted className={panelClass}>
        <FindSongs />
      </TabsContent>
    </Tabs>
  )
}

function FindSongs() {
  const [source, setSource] = useState<string | null>('library')
  const [webKeyword, setWebKeyword] = useState('')

  const searchWeb = (keyword: string) => {
    setWebKeyword(keyword)
    setSource('web')
  }

  return (
    <Tabs value={source} onValueChange={setSource} className="min-h-0 flex-1 gap-0">
      <TabsContent value="library" keepMounted className={panelClass}>
        <LibraryTab onSearchWeb={searchWeb} />
      </TabsContent>
      <TabsContent value="fav" keepMounted className={panelClass}>
        <FavTab />
      </TabsContent>
      <TabsContent value="web" keepMounted className={panelClass}>
        <WebSearchTab keyword={webKeyword} onKeywordChange={setWebKeyword} />
      </TabsContent>
      <TabsContent value="upload" keepMounted className={panelClass}>
        <UploadTab />
      </TabsContent>
      <div className="p-3 pt-0">
        <TabsList variant="line" aria-label="歌曲来源" className="w-full">
          <TabsTrigger value="library">曲库</TabsTrigger>
          <TabsTrigger value="fav">收藏</TabsTrigger>
          <TabsTrigger value="web">网络</TabsTrigger>
          <TabsTrigger value="upload">粘贴</TabsTrigger>
        </TabsList>
      </div>
    </Tabs>
  )
}

function CurrentSong() {
  const song = useStore($currentSongData)
  const isFav = useStore($favIdList).includes(song?.slug ?? '')

  if (!song) return null

  return (
    <div className="flex shrink-0 items-center border-b bg-well py-0.5 pr-1.5 pl-5">
      <span className="min-w-0 flex-1 truncate text-base font-semibold">{song.title}</span>
      <Button
        variant="ghost"
        size="icon-lg"
        aria-label={isFav ? '取消收藏' : '收藏'}
        className={isFav ? 'text-foreground' : undefined}
        onClick={() => (isFav ? removeFav(song.slug) : addFav(song))}
      >
        {isFav ? <RiHeartFill /> : <RiHeartLine />}
      </Button>
      <Button variant="ghost" size="icon-lg" aria-label="撤下歌曲" onClick={() => switchSong(null)}>
        <RiCloseLine />
      </Button>
    </div>
  )
}
