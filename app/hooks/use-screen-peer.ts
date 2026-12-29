import { Peer } from 'peerjs'
import { useEffect } from 'react'
import { closeChannel, getServerOptions, handlePeer, refreshConnectStatus, trackChannel } from '~/lib/connect'
import { pushSnapShot, receiveAction } from '~/lib/coreState'
import { pushPrompterState } from '~/lib/prompter'
import { $roomId } from '~/stores/connect'
import { $connectionDialogOpen } from '~/stores/ui'

const startPeer = () => {
  const roomId = sessionStorage.getItem('screenRoomId')
  const options = getServerOptions()
  const peer = roomId ? new Peer(roomId, options) : new Peer(options)
  handlePeer(peer)
  peer.on('open', (id) => {
    // 向服务器取房间号的途中被销毁时，PeerJS 仍会触发 open
    if (peer.destroyed) return
    $roomId.set(id)
    refreshConnectStatus()
    sessionStorage.setItem('screenRoomId', id)
  })
  peer.on('connection', (conn) => {
    closeChannel(conn.peer)
    trackChannel(
      conn,
      () => {
        refreshConnectStatus()
        $connectionDialogOpen.set(false)
        pushSnapShot()
        pushPrompterState()
      },
      receiveAction,
      (failed) => refreshConnectStatus(failed ? 'error' : 'ready')
    )
  })
  return peer
}

/** 屏幕端的 Peer：注册房间号并等待遥控器连接，从浏览器的往返缓存恢复时重新注册。 */
export function useScreenPeer() {
  useEffect(() => {
    let peer: Peer | undefined
    // 延后一个任务再创建：StrictMode 会立刻卸载重挂一次，不能让服务器上留下两个 Peer
    const timer = setTimeout(() => {
      peer = startPeer()
    })
    const stop = () => {
      clearTimeout(timer)
      peer?.destroy()
    }
    const restore = (event: PageTransitionEvent) => {
      if (event.persisted) peer = startPeer()
    }
    window.addEventListener('pagehide', stop)
    window.addEventListener('pageshow', restore)
    return () => {
      window.removeEventListener('pagehide', stop)
      window.removeEventListener('pageshow', restore)
      stop()
    }
  }, [])
}
