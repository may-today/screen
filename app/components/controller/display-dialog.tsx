import { RiFontSize } from '@remixicon/react'
import { DisplaySettings } from '~/components/common/display-settings'
import { Button } from '~/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '~/components/ui/dialog'

export function DisplayDialog() {
  return (
    <Dialog>
      <DialogTrigger render={<Button variant="ghost" size="icon" aria-label="显示设置" />}>
        <RiFontSize />
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>显示设置</DialogTitle>
          <DialogDescription>改动会立即用于所有已连接的屏幕</DialogDescription>
        </DialogHeader>
        <DisplaySettings />
      </DialogContent>
    </Dialog>
  )
}
