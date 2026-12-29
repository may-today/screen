import { useStore } from '@nanostores/react'
import { RiCloseLine } from '@remixicon/react'
import { useMemo } from 'react'
import { encode } from 'uqr'
import { Brand } from '~/components/common/brand'
import { ConnectErrorDialog } from '~/components/common/connect-error-dialog'
import { PeerServerButton } from '~/components/common/peer-server-button'
import { ServerHint } from '~/components/common/server-hint'
import { Button } from '~/components/ui/button'
import { Dialog, DialogClose, DialogContent, DialogTitle } from '~/components/ui/dialog'
import { changeRoomId, useScreenPeer } from '~/hooks/use-screen-peer'
import { getPairLink } from '~/lib/connect'
import { $roomId, $serverStatus } from '~/stores/connect'
import { $connectionDialogOpen } from '~/stores/ui'

/** 配对页：整屏显示 ID 和二维码，站在远处也能看清 */
export function RoomDialog() {
  useScreenPeer()
  const roomId = useStore($roomId)
  const serverStatus = useStore($serverStatus)
  const open = useStore($connectionDialogOpen)

  return (
    <>
      <Dialog open={open} onOpenChange={(nextOpen) => $connectionDialogOpen.set(nextOpen)}>
        <DialogContent
          fullScreen
          initialFocus="content"
          showCloseButton={false}
          className="grid grid-rows-[auto_1fr_auto]"
        >
          <header className="flex items-center gap-1 border-b bg-card px-[clamp(1rem,2.6vw,2.5rem)] py-[clamp(0.25rem,1.6svh,1rem)]">
            <DialogTitle className="flex-1 text-[clamp(1.0625rem,3.2svh,1.75rem)] leading-normal">
              <Brand />
              <span className="sr-only">连接遥控器</span>
            </DialogTitle>
            <PeerServerButton />
            <DialogClose render={<Button variant="ghost" size="icon-lg" aria-label="关闭" className="-mr-3" />}>
              <RiCloseLine />
            </DialogClose>
          </header>
          <div className="flex min-h-0 flex-col items-center justify-center gap-[3svh] px-[clamp(1rem,2.6vw,2.5rem)]">
            <p role="img" aria-label={`屏幕 ID ${roomId ?? ''}`} className="grid w-full grid-cols-6 gap-[1.4vw]">
              {Array.from(roomId ?? '      ', (digit, index) => (
                <span
                  key={index}
                  className="grid h-[min(24vw,38svh)] place-items-center rounded-[min(1.6vw,1.5rem)] border bg-key text-[min(16vw,28svh)] leading-none font-medium tabular-nums shadow-key"
                >
                  {digit}
                </span>
              ))}
            </p>
            <div className="flex items-center gap-4 text-[clamp(0.875rem,2.2svh,1.25rem)] empty:hidden">
              <ServerHint connecting="正在连接配对服务器" />
              {serverStatus === 'id-taken' && (
                <Button variant="outline" onClick={changeRoomId}>
                  换一个房间号
                </Button>
              )}
            </div>
          </div>
          <footer className="flex items-center justify-between gap-4 border-t bg-card px-[clamp(1rem,2.6vw,2.5rem)] py-[clamp(0.625rem,2.4svh,1.5rem)] text-[clamp(0.875rem,2.4svh,1.25rem)] text-muted-foreground">
            {location.host}
            {roomId && <PairCode roomId={roomId} />}
          </footer>
        </DialogContent>
      </Dialog>
      <ConnectErrorDialog />
    </>
  )
}

function PairCode({ roomId }: { roomId: string }) {
  const { path, size } = useMemo(() => {
    const { data, size } = encode(getPairLink(roomId), { ecc: 'M', border: 3 })
    const path = data.flatMap((row, y) => row.map((dark, x) => (dark ? `M${x} ${y}h1v1h-1z` : ''))).join('')
    return { path, size }
  }, [roomId])

  return (
    <svg
      role="img"
      aria-label="扫码打开遥控器"
      viewBox={`0 0 ${size} ${size}`}
      shapeRendering="crispEdges"
      className="size-[clamp(6.5rem,21svh,14rem)] rounded-lg bg-white fill-black"
    >
      <path d={path} />
    </svg>
  )
}
