import { useStore } from '@nanostores/react'
import { RiQuestionLine, RiServerLine } from '@remixicon/react'
import { ConnectErrorDialog } from '~/components/common/connect-error-dialog'
import { ServerHint } from '~/components/common/server-hint'
import { Button } from '~/components/ui/button'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '~/components/ui/dialog'
import { Popover, PopoverContent, PopoverTrigger } from '~/components/ui/popover'
import { changeRoomId, useScreenPeer } from '~/hooks/use-screen-peer'
import { getCustomPeerHost, promptCustomPeerHost } from '~/lib/connect'
import { $roomId, $serverStatus } from '~/stores/connect'
import { $connectionDialogOpen } from '~/stores/ui'

export function RoomDialog() {
  useScreenPeer()
  const roomId = useStore($roomId)
  const serverStatus = useStore($serverStatus)
  const open = useStore($connectionDialogOpen)
  const customPeerHost = getCustomPeerHost()

  return (
    <>
      <Dialog open={open} onOpenChange={(nextOpen) => $connectionDialogOpen.set(nextOpen)}>
        <DialogContent initialFocus="content">
          <DialogHeader>
            <DialogTitle>连接遥控器</DialogTitle>
            <DialogDescription>
              {customPeerHost ? `自定义 Peer: ${customPeerHost}` : '请在遥控端输入 ID 进行连接'}
            </DialogDescription>
          </DialogHeader>
          <p aria-label="屏幕 ID" className="py-4 text-center text-5xl font-semibold tracking-widest tabular-nums">
            {roomId || '------'}
          </p>
          <div className="flex flex-col items-center gap-2">
            <ServerHint connecting="正在连接配对服务器" />
            {serverStatus === 'id-taken' && (
              <Button variant="outline" onClick={changeRoomId}>
                换一个房间号
              </Button>
            )}
          </div>
          <div className="flex items-center justify-center gap-1 text-muted-foreground">
            建议在同一局域网下连接
            <Popover>
              <PopoverTrigger render={<Button variant="ghost" size="icon-xs" aria-label="连接说明" />}>
                <RiQuestionLine />
              </PopoverTrigger>
              <PopoverContent>
                我们将使用 WebRTC 连接。为保证最好的连接效果，请尽量让设备连接到同一个网络。
              </PopoverContent>
            </Popover>
          </div>
          <DialogFooter>
            <Button variant="ghost" onClick={promptCustomPeerHost}>
              <RiServerLine data-icon="inline-start" />
              更换 Peer 服务器
            </Button>
            <DialogClose render={<Button variant="outline" />}>暂不连接</DialogClose>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <ConnectErrorDialog />
    </>
  )
}
