import { useStore } from '@nanostores/react'
import { RiAddLine } from '@remixicon/react'
import { RoomDot, useRoomPhase } from '~/components/controller/room-status'
import { Button } from '~/components/ui/button'
import { maxRooms } from '~/lib/rooms'
import { cn } from '~/lib/utils'
import { $roomIdList } from '~/stores/connect'
import { $connectionDialogOpen, $openPanel } from '~/stores/ui'

/** 顶栏里每块屏幕一个标签，点开屏幕面板 */
export function RoomChips() {
  const roomIds = useStore($roomIdList)

  return (
    <div className="flex min-w-0 flex-1 items-center gap-2">
      {roomIds.map((id) => (
        <RoomChip key={id} id={id} />
      ))}
      {roomIds.length < maxRooms && (
        <Button
          variant="outline"
          size="sm"
          aria-label="连接屏幕"
          className="h-9"
          onClick={() => $connectionDialogOpen.set(true)}
        >
          <RiAddLine className="size-4.5" />
          {roomIds.length === 0 && '连接屏幕'}
        </Button>
      )}
    </div>
  )
}

function RoomChip({ id }: { id: string }) {
  const { tone, label } = useRoomPhase(id)

  return (
    <Button
      variant="outline"
      size="sm"
      aria-label={`屏幕 ${id}，${label}`}
      className={cn('h-9 gap-1.5 text-sm', tone === 'failed' && 'border-destructive/50 text-destructive')}
      onClick={() => $openPanel.set('screens')}
    >
      <RoomDot id={id} />
      <span className="tabular-nums">{id}</span>
    </Button>
  )
}
