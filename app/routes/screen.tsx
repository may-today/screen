import { StatusBar } from '~/components/common/status-bar'
import { FloatControlBar } from '~/components/screen/float-control-bar'
import { PagingArea } from '~/components/screen/paging-area'
import { RoomDialog } from '~/components/screen/room-dialog'
import { ScreenDisplay } from '~/components/screen/screen-display'
import { usePrompter } from '~/hooks/use-prompter'
import { useSongData } from '~/hooks/use-song-data'

export const meta = () => [{ title: '屏幕 - MayScreen' }]

export default function Screen() {
  useSongData()
  usePrompter('screen')

  return (
    <main className="relative h-svh overflow-hidden bg-black text-white">
      <ScreenDisplay />
      <PagingArea />
      <div className="absolute bottom-2 left-2">
        <StatusBar />
      </div>
      <div className="absolute right-2 bottom-2">
        <FloatControlBar />
      </div>
      <RoomDialog />
    </main>
  )
}
