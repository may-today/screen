import { useEffect } from 'react'
import { closeChannel, startPeer, trackChannel } from '~/lib/connect'
import { pushSnapShot, receiveAction } from '~/lib/coreState'
import { pushPrompterState } from '~/lib/prompter'
import { $connectStatus, $roomId, $serverStatus } from '~/stores/connect'
import { $connectionDialogOpen } from '~/stores/ui'

/** 连过遥控器的房间号 */
export const storedRoomId = () => sessionStorage.getItem('screenRoomId')
// 不向服务器要号：少一次请求，也就少一处会失败的地方；撞号时服务器会拒绝，再换一个
const newRoomId = () => String(Math.floor(Math.random() * 1000000)).padStart(6, '0')

const startScreen = () => {
  let roomId = storedRoomId() || newRoomId()
  const session = startPeer({
    getId: () => roomId,
    onOpen: (id) => $roomId.set(id),
    onIdTaken: () => {
      // 用过的房间号要保留，遥控器会按它重连；异常退出后服务器过一会儿才会释放
      if (!storedRoomId()) roomId = newRoomId()
    },
    onConnection: (conn) => {
      closeChannel(conn.peer)
      trackChannel(
        conn,
        () => {
          sessionStorage.setItem('screenRoomId', roomId)
          $connectionDialogOpen.set(false)
          pushSnapShot(conn.peer, true)
          pushPrompterState(conn.peer)
        },
        (action) => receiveAction(action, conn.peer, roomId),
        () => {
          // 遥控器正常会在几秒内重连。没回来的话，本机和服务器的连接可能也断了却没察觉
          setTimeout(() => $connectStatus.get() === 'ready' && session.refresh(), 10000)
        }
      )
    },
  })
  return session.stop
}

let stopScreen: (() => void) | undefined
const register = () => {
  stopScreen ??= startScreen()
}
const unregister = () => {
  stopScreen?.()
  stopScreen = undefined
}

/** 放弃被占用的房间号，换一个新的 */
export const changeRoomId = () => {
  sessionStorage.removeItem('screenRoomId')
  unregister()
  $serverStatus.set('connecting')
  register()
}

/**
 * 屏幕端：很多时候是单机使用，打开配对页时才向服务器登记房间号。
 * 连过遥控器的屏幕刷新后直接登记，遥控器会按原来的房间号重连。
 */
export function useScreenPeer() {
  useEffect(() => {
    if (storedRoomId()) register()
    // 在配对页更换服务器会刷新页面，之后回到配对页
    if (sessionStorage.getItem('screenPairing')) $connectionDialogOpen.set(true)
    const unlisten = $connectionDialogOpen.subscribe((open) => {
      if (open) {
        sessionStorage.setItem('screenPairing', '1')
        register()
      } else sessionStorage.removeItem('screenPairing')
    })
    let registered = false
    const leave = () => {
      registered = !!stopScreen
      unregister()
    }
    // 从浏览器的往返缓存恢复时重新登记
    const restore = (event: PageTransitionEvent) => event.persisted && registered && register()
    window.addEventListener('pagehide', leave)
    window.addEventListener('pageshow', restore)
    return () => {
      unlisten()
      window.removeEventListener('pagehide', leave)
      window.removeEventListener('pageshow', restore)
      unregister()
    }
  }, [])
}
