import { useStore } from '@nanostores/react'
import { RiAddLine } from '@remixicon/react'
import { Button } from '~/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '~/components/ui/dialog'
import { forgetRoom } from '~/lib/connect'
import { cn } from '~/lib/utils'
import { $connectStatus, $roomIdList, $roomStatus, getStatusTextByStatus } from '~/stores/connect'
import { $connectionDialogOpen, $statusText } from '~/stores/ui'
import type { ConnectStatus } from '~/types'

const dotClass: Record<ConnectStatus, string> = {
  'not-ready': 'bg-muted-foreground',
  ready: 'bg-muted-foreground',
  connected: 'bg-success',
  connecting: 'bg-warning',
  error: 'bg-destructive',
}

const openPairing = () => $connectionDialogOpen.set(true)

function StatusDot({ status }: { status: ConnectStatus }) {
  return <span className={cn('size-1.5 rounded-full transition-colors', dotClass[status])} />
}

export function StatusBar({ controller = false }: { controller?: boolean }) {
  const connectStatus = useStore($connectStatus)
  const roomIds = useStore($roomIdList)
  const statusText = useStore($statusText)

  return (
    <div className="flex min-w-0 items-center gap-1">
      {controller && roomIds.length > 0 ? (
        <>
          {roomIds.map((id) => (
            <RoomStatus key={id} id={id} />
          ))}
          {roomIds.length < 3 && (
            <Button variant="ghost" size="icon-sm" aria-label="新增连接" onClick={openPairing}>
              <RiAddLine />
            </Button>
          )}
        </>
      ) : (
        <Button
          variant="ghost"
          size="sm"
          aria-label={`连接设置，${getStatusTextByStatus(connectStatus)}`}
          onClick={openPairing}
        >
          <StatusDot status={connectStatus} />
          {connectStatus !== 'connected' && '连接'}
        </Button>
      )}
      {/* 文字变化时换 key，让淡出动画重新计时 */}
      <span
        key={statusText}
        className="min-w-0 animate-out truncate text-xs text-muted-foreground delay-2000 duration-400 fade-out fill-mode-forwards"
      >
        {statusText}
      </span>
    </div>
  )
}

function RoomStatus({ id }: { id: string }) {
  const status = useStore($roomStatus).get(id) ?? 'not-ready'
  const statusText = getStatusTextByStatus(status)

  return (
    <Dialog>
      <DialogTrigger render={<Button variant="outline" size="xs" aria-label={`屏幕 ${id}，${statusText}`} />}>
        <StatusDot status={status} />
        <span className="tabular-nums">{id}</span>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>屏幕 {id}</DialogTitle>
          <DialogDescription>{statusText}</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant="destructive" onClick={() => forgetRoom(id)}>
            断开连接
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
