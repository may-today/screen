import { useStore } from '@nanostores/react'
import { RiErrorWarningLine, RiServerLine } from '@remixicon/react'
import { useState } from 'react'
import { ConnectErrorDialog } from '~/components/common/connect-error-dialog'
import { Button } from '~/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '~/components/ui/dialog'
import { InputOTP, InputOTPGroup, InputOTPSlot } from '~/components/ui/input-otp'
import { Spinner } from '~/components/ui/spinner'
import { useControllerPeer } from '~/hooks/use-controller-peer'
import { getCustomPeerHost, promptCustomPeerHost } from '~/lib/connect'
import { $connectStatus } from '~/stores/connect'
import { $connectionDialogOpen } from '~/stores/ui'
import type { ConnectStatus } from '~/types'

const readPreviousRooms = () => (sessionStorage.getItem('controllerRoomId') || '').split(',').filter(Boolean)

export function ConnectDialog() {
  const connectToRoom = useControllerPeer()
  const connectStatus = useStore($connectStatus)
  const open = useStore($connectionDialogOpen)
  const [roomId, setRoomId] = useState('')
  const [previousRooms] = useState(readPreviousRooms)
  const customPeerHost = getCustomPeerHost()

  return (
    <>
      <Dialog open={open} onOpenChange={(nextOpen) => $connectionDialogOpen.set(nextOpen)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>连接屏幕</DialogTitle>
            <DialogDescription>
              {customPeerHost ? `自定义 Peer: ${customPeerHost}` : '请输入屏幕 ID 进行连接'}
            </DialogDescription>
          </DialogHeader>
          <div className="flex flex-col items-center gap-3 py-2">
            <InputOTP
              aria-label="屏幕 ID"
              autoComplete="off"
              value={roomId}
              onValueChange={setRoomId}
              onValueCommit={(value) => {
                connectToRoom(value)
                setRoomId('')
              }}
            >
              <InputOTPGroup>
                {[0, 1, 2, 3, 4, 5].map((index) => (
                  <InputOTPSlot key={index} index={index} className="size-11 text-base" />
                ))}
              </InputOTPGroup>
            </InputOTP>
            {previousRooms.length > 0 && (
              <Button variant="outline" onClick={() => previousRooms.forEach(connectToRoom)}>
                连接到上次：<span className="tabular-nums">{previousRooms.join(' · ')}</span>
              </Button>
            )}
            <ConnectHint status={connectStatus} />
          </div>
          <DialogFooter>
            <Button variant="ghost" onClick={promptCustomPeerHost}>
              <RiServerLine data-icon="inline-start" />
              更换 Peer 服务器
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <ConnectErrorDialog />
    </>
  )
}

function ConnectHint({ status }: { status: ConnectStatus }) {
  if (status === 'not-ready' || status === 'connecting') {
    return (
      <p className="flex items-center gap-2 text-muted-foreground">
        <Spinner aria-hidden />
        {status === 'not-ready' ? '正在准备...' : '正在连接...'}
      </p>
    )
  }
  if (status === 'error') {
    return (
      <p role="alert" className="flex items-center gap-2 text-destructive">
        <RiErrorWarningLine className="size-4" />
        连接失败，请重试
      </p>
    )
  }
  return null
}
