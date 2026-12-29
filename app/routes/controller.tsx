import { AboutDialog } from '~/components/common/about-dialog'
import { LyricList } from '~/components/common/lyric-list'
import { StatusBar } from '~/components/common/status-bar'
import { ConnectDialog } from '~/components/controller/connect-dialog'
import { ControlPanel } from '~/components/controller/control-panel'
import { DisplayDialog } from '~/components/controller/display-dialog'
import { RoomAlerts } from '~/components/controller/room-status'
import { SongSheet } from '~/components/controller/song-sheet'
import { usePrompter } from '~/hooks/use-prompter'
import { useSongData } from '~/hooks/use-song-data'

export const meta = () => [{ title: '遥控器 - MayScreen' }]

export default function Controller() {
  useSongData()
  usePrompter('controller')

  return (
    <main className="flex h-svh flex-col overflow-hidden">
      <LyricList className="flex-1" />
      <RoomAlerts />
      <ControlPanel />
      <footer className="flex h-11 shrink-0 items-center justify-between gap-2 border-t px-3">
        <StatusBar controller />
        <div className="flex items-center">
          <DisplayDialog />
          <AboutDialog />
        </div>
      </footer>
      <SongSheet />
      <ConnectDialog />
    </main>
  )
}
