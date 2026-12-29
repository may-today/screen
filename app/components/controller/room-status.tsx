import { useStore } from '@nanostores/react'
import { RiCloseLine } from '@remixicon/react'
import { Button } from '~/components/ui/button'
import { forgetRoom, retryRoom } from '~/lib/rooms'
import { cn } from '~/lib/utils'
import { $roomIdList, $roomStatus, roomPhaseInfo } from '~/stores/connect'

const dotClass = { busy: 'bg-warning animate-pulse', ok: 'bg-success', failed: 'bg-destructive' }

export const useRoomPhase = (id: string) => roomPhaseInfo[useStore($roomStatus).get(id) ?? 'waiting']

export function RoomDot({ id }: { id: string }) {
  return <span className={cn('size-1.5 shrink-0 rounded-full transition-colors', dotClass[useRoomPhase(id).tone])} />
}

/** 每块屏幕一行：状态、重试、断开。配对页和屏幕面板共用 */
export function RoomList() {
  const roomIds = useStore($roomIdList)

  if (roomIds.length === 0) return null

  return (
    <ul aria-label="屏幕列表" className="flex w-full flex-col">
      {roomIds.map((id) => (
        <RoomRow key={id} id={id} />
      ))}
    </ul>
  )
}

function RoomRow({ id }: { id: string }) {
  const { tone, label, hint } = useRoomPhase(id)

  return (
    <li className="flex min-h-15 items-center gap-3 border-b border-hairline py-2">
      <RoomDot id={id} />
      <div className="min-w-0 flex-1">
        <p className="text-base tabular-nums">{id}</p>
        <p
          className={cn(
            'text-xs',
            tone === 'ok' && 'sr-only',
            tone === 'failed' ? 'text-destructive' : 'text-muted-foreground'
          )}
        >
          {label}
          {hint && `，${hint}`}
        </p>
      </div>
      {tone === 'failed' && (
        <Button variant="outline" aria-label={`重试屏幕 ${id}`} onClick={() => retryRoom(id)}>
          重试
        </Button>
      )}
      <Button variant="ghost" size="icon-lg" aria-label={`断开屏幕 ${id}`} onClick={() => forgetRoom(id)}>
        <RiCloseLine />
      </Button>
    </li>
  )
}

/** 出问题的屏幕固定显示在顶栏下方，恢复后自动消失 */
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
    <div className="flex min-h-12.5 items-center gap-2.5 border-b border-destructive/40 bg-destructive/10 py-1 pr-3 pl-3.5 text-sm text-destructive short:min-h-11">
      <RoomDot id={id} />
      <p className="min-w-0 flex-1">
        <span className="font-semibold tabular-nums">{id}</span> {label}
        {hint && `，${hint}`}
      </p>
      <Button variant="outline" className="short:h-9" aria-label={`重试屏幕 ${id}`} onClick={() => retryRoom(id)}>
        重试
      </Button>
    </div>
  )
}
