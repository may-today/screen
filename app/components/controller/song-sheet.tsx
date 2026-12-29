import { useStore } from '@nanostores/react'
import { SongPicker } from '~/components/common/song-picker'
import { Sheet, SheetContent, SheetTitle } from '~/components/ui/sheet'
import { $sidebarOpen } from '~/stores/ui'

export function SongSheet() {
  const open = useStore($sidebarOpen)

  return (
    <Sheet open={open} onOpenChange={(nextOpen) => $sidebarOpen.set(nextOpen)}>
      <SheetContent side="left" keepMounted showCloseButton={false} className="gap-0 data-[side=left]:w-[85%]">
        <SheetTitle className="sr-only">选择歌曲</SheetTitle>
        <SongPicker className="flex-1" />
      </SheetContent>
    </Sheet>
  )
}
