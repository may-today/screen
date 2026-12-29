import { useStore } from '@nanostores/react'
import { RiErrorWarningLine } from '@remixicon/react'
import { Button } from '~/components/ui/button'
import { forgetRoom, retryRoom } from '~/lib/rooms'
import { cn } from '~/lib/utils'
import { $roomIdList, $roomStatus, roomPhaseInfo } from '~/stores/connect'

const dotClass = { busy: 'bg-warning', ok: 'bg-success', failed: 'bg-destructive' }

export const useRoomPhase = (id: string) => roomPhaseInfo[useStore($roomStatus).get(id) ?? 'waiting']

export function RoomDot({ id }: { id: string }) {
  return <span className={cn('size-1.5 shrink-0 rounded-full transition-colors', dotClass[useRoomPhase(id).tone])} />
}

/** 连接对话框里的屏幕列表 */
export function RoomList() {
  const roomIds = useStore($roomIdList)

  if (roomIds.length === 0) return null

  return (
    <ul aria-label="屏幕列表" className="flex w-full flex-col gap-1">
      {roomIds.map((id) => (
        <RoomRow key={id} id={id} />
      ))}
    </ul>
  )
}

function RoomRow({ id }: { id: string }) {
  const { tone, label, hint } = useRoomPhase(id)

  return (
    <li className="flex min-h-11 items-center gap-2 rounded-lg border px-3 py-1.5">
      <RoomDot id={id} />
      <div className="min-w-0 flex-1">
        <p className="flex flex-wrap items-baseline gap-x-2">
          <span className="tabular-nums">{id}</span>
          <span className={cn('text-xs', tone === 'failed' ? 'text-destructive' : 'text-muted-foreground')}>
            {label}
          </span>
        </p>
        {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
      </div>
      {tone === 'failed' && (
        <Button variant="outline" size="sm" aria-label={`重试屏幕 ${id}`} onClick={() => retryRoom(id)}>
          重试
        </Button>
      )}
      <Button variant="ghost" size="sm" aria-label={`移除屏幕 ${id}`} onClick={() => forgetRoom(id)}>
        移除
      </Button>
    </li>
  )
}

/** 出问题的屏幕固定显示在操作区上方，恢复后自动消失 */
export function RoomAlerts() {
  const roomIds = useStore($roomIdList)
  const status = useStore($roomStatus)
  const failed = roomIds.filter((id) => roomPhaseInfo[status.get(id) ?? 'waiting'].tone === 'failed')

  return (
    <div role="alert" className="shrink-0">
      {failed.map((id) => (
        <RoomAlert key={id} id={id} />
      ))}
    </div>
  )
}

function RoomAlert({ id }: { id: string }) {
  const { label, hint } = useRoomPhase(id)

  return (
    <div className="flex items-center gap-2 border-t border-destructive/40 bg-destructive/15 px-3 py-1.5 text-sm">
      <RiErrorWarningLine className="size-4 shrink-0 text-destructive" />
      <p className="min-w-0 flex-1">
        <span className="font-medium">
          屏幕 <span className="tabular-nums">{id}</span> {label}
        </span>
        <span className="block text-xs text-muted-foreground">{hint}</span>
      </p>
      <Button variant="outline" className="h-9" aria-label={`重试屏幕 ${id}`} onClick={() => retryRoom(id)}>
        重试
      </Button>
    </div>
  )
}
