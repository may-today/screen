import { AboutDialog } from '~/components/common/about-dialog'
import { LyricList } from '~/components/common/lyric-list'
import { StatusBar } from '~/components/common/status-bar'
import { ConnectDialog } from '~/components/controller/connect-dialog'
import { ControlPanel } from '~/components/controller/control-panel'
import { SongSheet } from '~/components/controller/song-sheet'
import { useSongData } from '~/hooks/use-song-data'

export const meta = () => [{ title: '遥控器 - MayScreen' }]

export default function Controller() {
  useSongData()

  return (
    <main className="flex h-svh flex-col overflow-hidden">
      <LyricList className="flex-1" />
      <ControlPanel />
      <footer className="flex h-11 shrink-0 items-center justify-between gap-2 border-t px-3">
        <StatusBar controller />
        <AboutDialog />
      </footer>
      <SongSheet />
      <ConnectDialog />
    </main>
  )
}
