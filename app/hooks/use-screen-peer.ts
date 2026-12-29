import { useEffect } from 'react'
import { closeChannel, startPeer, trackChannel } from '~/lib/connect'
import { pushSnapShot, receiveAction } from '~/lib/coreState'
import { pushPrompterState } from '~/lib/prompter'
import { $connectStatus, $roomId } from '~/stores/connect'
import { $connectionDialogOpen } from '~/stores/ui'

const storedRoomId = () => sessionStorage.getItem('screenRoomId')
// 不向服务器要号：少一次请求，也就少一处会失败的地方；撞号时服务器会拒绝，再换一个
const newRoomId = () => String(Math.floor(Math.random() * 1000000)).padStart(6, '0')

const startScreen = () => {
  let roomId = storedRoomId() || newRoomId()
  const session = startPeer({
    getId: () => roomId,
    onOpen: (id) => {
      $roomId.set(id)
      sessionStorage.setItem('screenRoomId', id)
    },
    onIdTaken: () => {
      // 用过的房间号要保留，遥控器会按它重连；异常退出后服务器过一会儿才会释放
      if (!storedRoomId()) roomId = newRoomId()
    },
    onConnection: (conn) => {
      closeChannel(conn.peer)
      trackChannel(
        conn,
        () => {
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

/** 放弃被占用的房间号，换一个新的 */
export const changeRoomId = () => {
  sessionStorage.removeItem('screenRoomId')
  location.reload()
}

/** 屏幕端：登记房间号并等待遥控器连接，从浏览器的往返缓存恢复时重新登记。 */
export function useScreenPeer() {
  useEffect(() => {
    let stop = startScreen()
    const restore = (event: PageTransitionEvent) => {
      if (event.persisted) stop = startScreen()
    }
    const leave = () => stop()
    window.addEventListener('pagehide', leave)
    window.addEventListener('pageshow', restore)
    return () => {
      window.removeEventListener('pagehide', leave)
      window.removeEventListener('pageshow', restore)
      stop()
    }
  }, [])
}
