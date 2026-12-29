import { useStore } from '@nanostores/react'
import { RiAddLine } from '@remixicon/react'
import { PanelClose, PanelHeader } from '~/components/common/console'
import { RoomList } from '~/components/controller/room-status'
import { Button } from '~/components/ui/button'
import { Sheet, SheetContent, SheetTitle } from '~/components/ui/sheet'
import { useConsoleLayout } from '~/hooks/use-console-layout'
import { maxRooms } from '~/lib/rooms'
import { $roomIdList } from '~/stores/connect'
import { $connectionDialogOpen, $openPanel } from '~/stores/ui'

export function ScreensPanel() {
  const open = useStore($openPanel) === 'screens'
  const roomIds = useStore($roomIdList)
  const wide = useConsoleLayout() === 'wide'

  const addScreen = () => {
    $openPanel.set(null)
    $connectionDialogOpen.set(true)
  }

  return (
    <Sheet open={open} onOpenChange={(nextOpen) => $openPanel.set(nextOpen ? 'screens' : null)}>
      <SheetContent side={wide ? 'right' : 'bottom'} showCloseButton={false}>
        <PanelHeader>
          <SheetTitle className="flex-1 font-semibold">屏幕</SheetTitle>
          <PanelClose />
        </PanelHeader>
        <div className="flex flex-col gap-4 overflow-y-auto p-5 pt-2">
          <RoomList />
          {roomIds.length < maxRooms && (
            <Button variant="outline" size="lg" className="w-full" onClick={addScreen}>
              <RiAddLine data-icon="inline-start" />
              连接屏幕
            </Button>
          )}
        </div>
      </SheetContent>
    </Sheet>
  )
}
