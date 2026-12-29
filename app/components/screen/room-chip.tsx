import { useStore } from '@nanostores/react'
import { RiRemoteControlLine } from '@remixicon/react'
import { Button } from '~/components/ui/button'
import { storedRoomId } from '~/hooks/use-screen-peer'
import { cn } from '~/lib/utils'
import { $connectStatus, $roomId, connectStatusText } from '~/stores/connect'
import { $connectionDialogOpen } from '~/stores/ui'
import type { ConnectStatus } from '~/types'

const dotClass: Record<ConnectStatus, string> = {
  'not-ready': 'bg-muted-foreground',
  ready: 'bg-muted-foreground',
  connected: 'bg-success',
  connecting: 'bg-warning',
  error: 'bg-destructive',
}

/** 本屏的 ID 和连接状态，点开配对页 */
export function RoomChip() {
  const status = useStore($connectStatus)
  const roomId = useStore($roomId)
  const label = roomId ?? (storedRoomId() || status === 'error' ? connectStatusText[status] : null)

  return (
    <Button
      variant="outline"
      size="sm"
      aria-label={roomId ? `屏幕 ID ${roomId}，${connectStatusText[status]}` : (label ?? '连接遥控器')}
      className="h-9 gap-1.5 text-sm"
      onClick={() => $connectionDialogOpen.set(true)}
    >
      {label ? (
        <>
          <span className={cn('size-1.5 rounded-full transition-colors', dotClass[status])} />
          <span className="tabular-nums">{label}</span>
        </>
      ) : (
        <>
          <RiRemoteControlLine />
          连接遥控器
        </>
      )}
    </Button>
  )
}
