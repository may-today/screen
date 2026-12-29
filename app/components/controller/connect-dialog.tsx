import { useStore } from '@nanostores/react'
import { RiServerLine } from '@remixicon/react'
import { useEffect, useState } from 'react'
import { ConnectErrorDialog } from '~/components/common/connect-error-dialog'
import { ServerHint } from '~/components/common/server-hint'
import { RoomList } from '~/components/controller/room-status'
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
import { getCustomPeerHost, promptCustomPeerHost } from '~/lib/connect'
import { connectRoom, maxRooms, startController } from '~/lib/rooms'
import { $roomIdList } from '~/stores/connect'
import { $connectionDialogOpen } from '~/stores/ui'

const readPreviousRooms = () => (sessionStorage.getItem('controllerRoomId') || '').split(',').filter(Boolean)

export function ConnectDialog() {
  const roomIds = useStore($roomIdList)
  const open = useStore($connectionDialogOpen)
  const [roomId, setRoomId] = useState('')
  const [previousRooms] = useState(readPreviousRooms)
  const customPeerHost = getCustomPeerHost()
  const full = roomIds.length >= maxRooms
  const canRestore = !full && previousRooms.some((id) => !roomIds.includes(id))

  useEffect(startController, [])

  return (
    <>
      <Dialog open={open} onOpenChange={(nextOpen) => $connectionDialogOpen.set(nextOpen)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>连接屏幕</DialogTitle>
            <DialogDescription>
              {customPeerHost
                ? `自定义 Peer: ${customPeerHost}`
                : full
                  ? `最多连接 ${maxRooms} 块屏幕，移除一块后才能新增`
                  : '请输入屏幕 ID 进行连接'}
            </DialogDescription>
          </DialogHeader>
          <div className="flex flex-col items-center gap-3 py-2">
            <InputOTP
              aria-label="屏幕 ID"
              autoComplete="off"
              disabled={full}
              value={roomId}
              onValueChange={setRoomId}
              onValueCommit={(value) => {
                connectRoom(value)
                setRoomId('')
              }}
            >
              <InputOTPGroup>
                {[0, 1, 2, 3, 4, 5].map((index) => (
                  <InputOTPSlot key={index} index={index} className="size-11 text-base" />
                ))}
              </InputOTPGroup>
            </InputOTP>
            {canRestore && (
              <Button variant="outline" onClick={() => previousRooms.forEach(connectRoom)}>
                连接到上次：<span className="tabular-nums">{previousRooms.join(' · ')}</span>
              </Button>
            )}
            <RoomList />
            <ServerHint connecting="正在连接配对服务器，可以先输入 ID" />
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
