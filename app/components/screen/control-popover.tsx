import { type ReactElement, useEffect, useState } from 'react'
import { AboutDialog } from '~/components/common/about-dialog'
import { AutoPlayButton } from '~/components/common/auto-play-button'
import { BlackScreenButton } from '~/components/common/black-screen-button'
import { ClearSongButton } from '~/components/common/clear-song-button'
import { DisplaySettings } from '~/components/common/display-settings'
import { ExtraViewDialog } from '~/components/common/extra-view-dialog'
import { FavButton } from '~/components/common/fav-button'
import { LyricList } from '~/components/common/lyric-list'
import { NextSongButton } from '~/components/common/next-song-button'
import { SongPicker } from '~/components/common/song-picker'
import { SongTitle } from '~/components/common/song-title'
import { TimerButton } from '~/components/common/timer-button'
import { Popover, PopoverContent, PopoverTrigger } from '~/components/ui/popover'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '~/components/ui/tabs'
import { $currentSongId, $singleTrack } from '~/stores/coreState'

/** 屏幕端自带的控制面板，不连遥控器也能单机使用 */
export function ControlPopover({ trigger }: { trigger: ReactElement }) {
  const [tab, setTab] = useState<string | null>('songs')

  // 选歌后切到歌词，清除歌曲后回到列表；遥控器远程换歌时也一样
  useEffect(() => $currentSongId.listen((songId) => setTab(songId ? 'lyrics' : 'songs')), [])
  // 歌单和收藏里的歌共用一个占位 id，相互切换时 id 不变
  useEffect(() => $singleTrack.listen((track) => track && setTab('lyrics')), [])

  return (
    <Popover modal>
      <PopoverTrigger render={trigger} />
      <PopoverContent
        side="top"
        align="end"
        keepMounted
        aria-label="控制面板"
        className="h-[80vh] max-h-150 w-[80vw] max-w-sm gap-0 overflow-hidden p-0"
      >
        <Tabs value={tab} onValueChange={setTab} className="min-h-0 flex-1 gap-0">
          <div className="flex items-center justify-between border-b p-2">
            <AboutDialog />
            <TabsList>
              <TabsTrigger value="songs">歌曲列表</TabsTrigger>
              <TabsTrigger value="lyrics">歌词</TabsTrigger>
              <TabsTrigger value="display">显示</TabsTrigger>
            </TabsList>
          </div>
          <TabsContent value="songs" keepMounted className="flex min-h-0 flex-col">
            <SongPicker className="flex-1" />
          </TabsContent>
          <TabsContent value="lyrics" keepMounted className="flex min-h-0 flex-col">
            <LyricList className="flex-1" />
            <div className="flex items-center justify-end gap-1 border-t p-2">
              <TimerButton />
              <AutoPlayButton />
              <FavButton />
            </div>
          </TabsContent>
          <TabsContent value="display" className="min-h-0 overflow-y-auto p-4">
            <DisplaySettings />
          </TabsContent>
        </Tabs>
        <NextSongButton className="m-2" />
        <div className="flex items-center gap-1 border-t p-2">
          <div className="flex min-w-0 flex-1 px-1">
            <SongTitle />
          </div>
          <ClearSongButton />
          <ExtraViewDialog />
          <BlackScreenButton />
        </div>
      </PopoverContent>
    </Popover>
  )
}
