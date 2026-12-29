import { RiCloseLine } from '@remixicon/react'
import { useStore } from '@nanostores/react'
import { useEffect } from 'react'
import { Console } from '~/components/common/console'
import { MoreMenu } from '~/components/common/more-menu'
import { RoomChip } from '~/components/screen/room-chip'
import { Button } from '~/components/ui/button'
import { Sheet, SheetClose, SheetContent, SheetTitle } from '~/components/ui/sheet'
import { $connectionDialogOpen, $controlDrawerOpen } from '~/stores/ui'

/** 屏幕端自带的控制面板，不连遥控器也能单机使用 */
export function ControlDrawer() {
  const open = useStore($controlDrawerOpen)

  useEffect(() => $connectionDialogOpen.listen((pairing) => pairing && $controlDrawerOpen.set(false)), [])

  return (
    <Sheet open={open} onOpenChange={(nextOpen) => $controlDrawerOpen.set(nextOpen)}>
      {/* 不压暗画面，观众看到的歌词不受影响 */}
      <SheetContent
        keepMounted
        showOverlay={false}
        showCloseButton={false}
        className="data-[side=right]:w-full data-[side=right]:sm:max-w-97.5 data-[side=right]:[@media(height<520px)]:sm:max-w-160"
      >
        <SheetTitle className="sr-only">控制面板</SheetTitle>
        <Console
          narrow
          header={
            <>
              <div className="min-w-0 flex-1">
                <RoomChip />
              </div>
              <MoreMenu />
              <SheetClose render={<Button variant="ghost" size="icon-lg" aria-label="收起面板" />}>
                <RiCloseLine />
              </SheetClose>
            </>
          }
        />
      </SheetContent>
    </Sheet>
  )
}
