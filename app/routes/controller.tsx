import { Brand } from '~/components/common/brand'
import { Console } from '~/components/common/console'
import { MoreMenu } from '~/components/common/more-menu'
import { ConnectDialog } from '~/components/controller/connect-dialog'
import { RoomChips } from '~/components/controller/room-chips'
import { RoomAlerts } from '~/components/controller/room-status'
import { ScreensPanel } from '~/components/controller/screens-panel'
import { usePrompter } from '~/hooks/use-prompter'
import { useSongData } from '~/hooks/use-song-data'

export const meta = () => [{ title: '遥控器 - MayScreen' }]

export default function Controller() {
  useSongData()
  usePrompter('controller')

  return (
    <main className="h-svh">
      <Console
        notice={<RoomAlerts />}
        header={
          <>
            <span className="hidden px-2 text-lg wide:inline">
              <Brand />
            </span>
            <RoomChips />
            <MoreMenu />
          </>
        }
      />
      <ScreensPanel />
      <ConnectDialog />
    </main>
  )
}
