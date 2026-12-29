import { useStore } from '@nanostores/react'
import { RiCloseLine, RiHistoryLine } from '@remixicon/react'
import { useEffect, useLayoutEffect, useState } from 'react'
import { ConnectErrorDialog } from '~/components/common/connect-error-dialog'
import { PeerServerButton } from '~/components/common/peer-server-button'
import { ServerHint } from '~/components/common/server-hint'
import { RoomList } from '~/components/controller/room-status'
import { Button } from '~/components/ui/button'
import { Dialog, DialogClose, DialogContent, DialogTitle } from '~/components/ui/dialog'
import { InputOTP, InputOTPGroup, InputOTPSlot } from '~/components/ui/input-otp'
import { toast } from '~/components/ui/toast'
import { takePairLink } from '~/lib/connect'
import { connectRoom, lastRooms, maxRooms, startController } from '~/lib/rooms'
import { $roomIdList } from '~/stores/connect'
import { $connectionDialogOpen } from '~/stores/ui'

/** 配对页：输入屏幕 ID，或由屏幕上的二维码带着 ID 打开 */
export function ConnectDialog() {
  const roomIds = useStore($roomIdList)
  const open = useStore($connectionDialogOpen)
  const [roomId, setRoomId] = useState('')
  const [previousRooms] = useState(lastRooms)
  const full = roomIds.length >= maxRooms
  const restorable = full ? [] : previousRooms.filter((id) => !roomIds.includes(id))

  // 遥控器离不开屏幕，打开就先配对
  useLayoutEffect(() => $connectionDialogOpen.set(true), [])

  useEffect(() => {
    const stop = startController()
    const linkedRoom = takePairLink()
    // 配对页可能马上因为恢复成功而收起，所以用浮动提示
    if (linkedRoom && !connectRoom(linkedRoom)) toast.error(`最多连接 ${maxRooms} 块屏幕，${linkedRoom} 没有加入`)
    return stop
  }, [])

  return (
    <>
      <Dialog open={open} onOpenChange={(nextOpen) => $connectionDialogOpen.set(nextOpen)}>
        <DialogContent
          fullScreen
          initialFocus='[aria-label="屏幕 ID"]'
          showCloseButton={false}
          className="overflow-y-auto"
        >
          <div className="mx-auto flex min-h-full max-w-107.5 flex-col px-5 pb-5">
            <header className="-mx-3 flex h-14 shrink-0 items-center justify-between">
              <PeerServerButton />
              <DialogClose render={<Button variant="ghost" size="icon-lg" aria-label="关闭" />}>
                <RiCloseLine />
              </DialogClose>
            </header>
            <DialogTitle className="mt-[min(14svh,7rem)] text-center text-[1.375rem]">输入屏幕上的数字</DialogTitle>
            <InputOTP
              aria-label="屏幕 ID"
              autoComplete="off"
              className="mt-7 mb-4 grid grid-cols-6"
              disabled={full}
              value={roomId}
              onValueChange={setRoomId}
              onValueCommit={(value) => {
                connectRoom(value)
                setRoomId('')
              }}
            >
              {[0, 1, 2, 3, 4, 5].map((index) => (
                <InputOTPGroup key={index}>
                  <InputOTPSlot index={index} className="h-16 w-full text-[1.75rem] font-medium" />
                </InputOTPGroup>
              ))}
            </InputOTP>
            <div className="flex flex-col items-center gap-4 text-sm">
              {full && <p className="text-muted-foreground">最多连接 {maxRooms} 块屏幕</p>}
              <RoomList />
              {restorable.length > 0 && (
                <Button
                  variant="outline"
                  size="lg"
                  aria-label={`连接上次的屏幕 ${restorable.join('、')}`}
                  onClick={() => restorable.forEach(connectRoom)}
                >
                  <RiHistoryLine data-icon="inline-start" />
                  {restorable.map((id) => (
                    <span key={id} className="tabular-nums">
                      {id}
                    </span>
                  ))}
                </Button>
              )}
              <ServerHint connecting="正在连接配对服务器" />
            </div>
          </div>
        </DialogContent>
      </Dialog>
      <ConnectErrorDialog />
    </>
  )
}
