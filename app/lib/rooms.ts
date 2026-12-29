import { $roomIdList, $roomStatus } from '~/stores/connect'
import { $connectionDialogOpen } from '~/stores/ui'
import type { RoomPhase, StateAction } from '~/types'
import { closeChannel, hasChannel, isDialing, pendingBytes, startPeer, trackChannel, type EndReason } from './connect'
import { pushSnapShot, receiveAction, sendPing, $version } from './coreState'
import { pushPrompterState } from './prompter'

export const maxRooms = 3
const firstPairAttempts = 8
const pingInterval = 1500

interface Room {
  /** 连上过的屏幕断开后会一直重连，没连上过的试几次就停下，多半是 ID 输错了 */
  paired: boolean
  /** 正在对话框里配对 */
  pairing: boolean
  attempt: number
  timer?: ReturnType<typeof setTimeout>
  /** 屏幕确认执行到的版本 */
  ack?: string
  unanswered: number
  resent: number
  pendingBytes: number
}

const rooms = new Map<string, Room>()
let session: ReturnType<typeof startPeer> | undefined
let selfId = ''
let versionChangedAt = 0
$version.listen(() => {
  versionChangedAt = Date.now()
})

const phaseOf = (id: string) => $roomStatus.get().get(id)
const setPhase = (id: string, phase: RoomPhase) => {
  if (phaseOf(id) === phase) return
  // nanostores 按引用比较，必须写入新的 Map 才会触发 UI 更新
  $roomStatus.set(new Map($roomStatus.get()).set(id, phase))
}

const savePairedRooms = () => {
  const paired = $roomIdList.get().filter((id) => rooms.get(id)?.paired)
  sessionStorage.setItem('controllerRoomId', paired.join(','))
}

const dial = (id: string) => {
  const room = rooms.get(id)
  if (!room || hasChannel(id)) return
  clearTimeout(room.timer)
  const conn = session?.connect(id)
  if (!conn) {
    // 服务器连上后会统一拨号
    setPhase(id, room.paired ? 'lost' : 'waiting')
    return
  }
  if (!room.paired) setPhase(id, room.attempt ? 'retrying' : 'connecting')
  trackChannel(
    conn,
    () => {
      Object.assign(room, { paired: true, attempt: 0, ack: undefined, unanswered: 0, resent: 0, pendingBytes: 0 })
      savePairedRooms()
      setPhase(id, 'syncing')
      pushSnapShot(id, true)
      pushPrompterState(id)
    },
    (action) => handleMessage(id, room, action),
    (reason) => handleEnd(id, room, reason)
  )
}

const handleEnd = (id: string, room: Room, reason: EndReason) => {
  if (rooms.get(id) !== room) return
  // 等一次直连超时要 15 秒，少试几次
  room.attempt += reason === 'timeout' ? 4 : 1
  if (!room.paired && room.attempt >= firstPairAttempts) {
    setPhase(id, reason === 'timeout' ? 'unreachable' : 'not-found')
    return
  }
  setPhase(id, room.paired ? 'lost' : 'retrying')
  const redial = () => {
    if (reason === 'closed') return dial(id)
    // 配对服务器有多个互不相通的实例，留在原连接上重拨永远找不到对方，重新登记才可能换到同一个实例。
    // 其他屏幕正在握手时先等它结束。
    if (isDialing()) room.timer = setTimeout(redial, 500)
    else if (session?.isOpen()) session.refresh()
  }
  room.timer = setTimeout(redial, Math.min(room.attempt * 500, 5000))
}

const handleMessage = (id: string, room: Room, action: StateAction) => {
  const previous = $version.get()
  const relay = receiveAction(action, id, selfId)
  // 本机跟随了这块屏幕的操作，它自己当然已经是这个版本
  if ($version.get() !== previous) room.ack = $version.get()
  // 旧版页面接通后也会发快照，但没有 handshake 字段
  if (action.type === 'sync_state' && action.handshake === undefined) {
    setPhase(id, 'outdated')
    finishPairing(room)
  }
  if (action.type === 'sync_ack' && action.payload.from === id) {
    room.ack = action.payload.version
    room.unanswered = 0
    updatePhase(id, room)
  }
  return relay
}

/** 配对成功就收起对话框，还有别的屏幕没连上时留着 */
const finishPairing = (room: Room) => {
  if (!room.pairing) return
  room.pairing = false
  if (!Array.from(rooms.values()).some(({ pairing }) => pairing)) $connectionDialogOpen.set(false)
}

const updatePhase = (id: string, room: Room) => {
  if (room.ack !== $version.get()) {
    // 正常的确认几十毫秒就到，刚操作完先不改状态，免得每按一次都闪
    if (Date.now() - versionChangedAt > 800) setPhase(id, room.resent >= 3 ? 'unresponsive' : 'syncing')
    return
  }
  room.resent = 0
  setPhase(id, 'synced')
  finishPairing(room)
}

/** 逐屏核对执行到的版本：落后就补发完整快照，没有回应就断开重连 */
const checkRooms = () => {
  for (const [id, room] of rooms) {
    const phase = phaseOf(id)
    if (phase === 'lost' || phase === 'outdated' || !hasChannel(id) || !room.paired) continue
    const pending = pendingBytes(id)
    const sending = pending > 0 && pending !== room.pendingBytes
    room.pendingBytes = pending
    if (sending) {
      setPhase(id, 'syncing')
      continue
    }
    // 数次数而不是看时间：手机锁屏后醒来，不能把自己睡着的时间算成对方没回应
    if (room.unanswered >= 6) {
      closeChannel(id)
      continue
    }
    if (room.unanswered >= 2) setPhase(id, 'unresponsive')
    else updatePhase(id, room)
    room.unanswered++
    if (pending > 0) continue
    if (room.ack !== $version.get() && Date.now() - versionChangedAt > pingInterval) {
      room.resent++
      pushSnapShot(id)
    }
    sendPing(selfId, id)
  }
}

export const connectRoom = (id: string) => {
  if (rooms.has(id)) return retryRoom(id)
  if (rooms.size >= maxRooms) return
  rooms.set(id, { paired: false, pairing: true, attempt: 0, unanswered: 0, resent: 0, pendingBytes: 0 })
  $roomIdList.set([...$roomIdList.get(), id])
  dial(id)
}

export const retryRoom = (id: string) => {
  const room = rooms.get(id)
  if (!room) return
  const phase = phaseOf(id)
  if (hasChannel(id) && phase !== 'unresponsive' && phase !== 'outdated') return
  closeChannel(id)
  room.attempt = 0
  if ((phase === 'not-found' || phase === 'unreachable') && session?.isOpen() && !isDialing()) {
    // 重新登记，登记好后会拨号
    setPhase(id, 'connecting')
    session.refresh()
  } else dial(id)
}

export const forgetRoom = (id: string) => {
  clearTimeout(rooms.get(id)?.timer)
  rooms.delete(id)
  $roomIdList.set($roomIdList.get().filter((roomId) => roomId !== id))
  const status = new Map($roomStatus.get())
  status.delete(id)
  $roomStatus.set(status)
  savePairedRooms()
  closeChannel(id)
}

const newControllerId = () => Math.random().toString(32).slice(2, 10)

export const startController = () => {
  selfId = sessionStorage.getItem('controllerUUID') || newControllerId()
  session = startPeer({
    getId: () => selfId,
    onOpen: (id) => {
      sessionStorage.setItem('controllerUUID', id)
      for (const [roomId, room] of rooms) {
        const phase = phaseOf(roomId)
        if (room.paired || phase === 'waiting' || phase === 'connecting' || phase === 'retrying') dial(roomId)
      }
    },
    onIdTaken: () => {
      selfId = newControllerId()
    },
  })
  const interval = setInterval(checkRooms, pingInterval)
  return () => {
    clearInterval(interval)
    session?.stop()
    session = undefined
  }
}
