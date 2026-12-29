import { useStore } from '@nanostores/react'
import { useState } from 'react'
import { ControlDrawer } from '~/components/screen/control-drawer'
import { FloatControlBar } from '~/components/screen/float-control-bar'
import { PagingArea } from '~/components/screen/paging-area'
import { RoomChip } from '~/components/screen/room-chip'
import { RoomDialog } from '~/components/screen/room-dialog'
import { ScreenDisplay } from '~/components/screen/screen-display'
import { Welcome } from '~/components/screen/welcome'
import { useAwake } from '~/hooks/use-awake'
import { usePrompter } from '~/hooks/use-prompter'
import { storedRoomId } from '~/hooks/use-screen-peer'
import { useSongData } from '~/hooks/use-song-data'
import { cn } from '~/lib/utils'
import { $connectStatus } from '~/stores/connect'
import { $blackScreen, $extraView } from '~/stores/coreState'
import { $currentSongData } from '~/stores/data'
import { $controlDrawerOpen } from '~/stores/ui'

export const meta = () => [{ title: '屏幕 - MayScreen' }]

export default function Screen() {
  useSongData()
  usePrompter('screen')
  const { awake, handlers } = useAwake()
  // 配对过的屏幕连不上时，角标一直留着，不用动鼠标也能发现
  const connectStatus = useStore($connectStatus)
  const offline = connectStatus === 'error' && !!storedRoomId()

  // 只在刚打开时欢迎，角落按钮也一直显示；用过之后即使撤下歌曲也保持黑屏，不让观众看到
  const [fresh, setFresh] = useState(() => !storedRoomId())
  const song = useStore($currentSongData)
  const extraView = useStore($extraView)
  const blackScreen = useStore($blackScreen)
  const drawerOpen = useStore($controlDrawerOpen)
  if (fresh && (song || extraView || blackScreen || connectStatus === 'connected')) setFresh(false)

  // 隐藏后不接收点按：第一下只唤出按钮，不会误触看不见的按钮
  const corner = 'absolute bottom-3 transition-opacity duration-300'
  const hidden = 'pointer-events-none opacity-0'

  return (
    <main data-page="screen" className="relative h-svh overflow-hidden bg-black text-white" {...handlers}>
      <ScreenDisplay />
      <PagingArea />
      {fresh && !drawerOpen && <Welcome />}
      <div className={cn(corner, 'left-3', !awake && !offline && !fresh && hidden)}>
        <RoomChip />
      </div>
      <div className={cn(corner, 'right-3', !awake && !fresh && hidden)}>
        <FloatControlBar />
      </div>
      <ControlDrawer />
      <RoomDialog />
    </main>
  )
}
