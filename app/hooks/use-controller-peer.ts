import { Peer } from 'peerjs'
import { useCallback, useEffect, useRef } from 'react'
import { getServerOptions, handlePeer, hasChannel, refreshConnectStatus, retryRoom, trackChannel } from '~/lib/connect'
import { pushSnapShot, receiveAction } from '~/lib/coreState'
import { pushPrompterState } from '~/lib/prompter'
import { $roomIdList, updateRoomStatus } from '~/stores/connect'
import { $connectionDialogOpen } from '~/stores/ui'

const dialRoom = (peer: Peer, roomId: string) => {
  const redial = () => retryRoom(roomId, (id) => dialRoom(peer, id))
  if (peer.destroyed || hasChannel(roomId)) return
  if (!peer.open) {
    redial()
    return
  }
  const conn = peer.connect(roomId, { reliable: true })
  trackChannel(
    conn,
    () => {
      if (!$roomIdList.get().includes(roomId)) {
        $roomIdList.set([...$roomIdList.get(), roomId])
      }
      sessionStorage.setItem('controllerRoomId', $roomIdList.get().join(','))
      updateRoomStatus(roomId, 'connected')
      refreshConnectStatus()
      $connectionDialogOpen.set(false)
      pushSnapShot()
      pushPrompterState()
    },
    receiveAction,
    (failed) => {
      updateRoomStatus(roomId, failed ? 'error' : 'ready')
      redial()
      refreshConnectStatus(failed ? 'error' : 'ready')
    }
  )
  updateRoomStatus(roomId, 'connecting')
  refreshConnectStatus()
}

/** 遥控器端的 Peer。返回连接指定屏幕的函数，一个遥控器可以同时连接多个屏幕。 */
export function useControllerPeer() {
  const peerRef = useRef<Peer | null>(null)

  useEffect(() => {
    // 延后一个任务再创建：StrictMode 会立刻卸载重挂一次，不能让服务器上留下两个 Peer
    const timer = setTimeout(() => {
      const uuid = sessionStorage.getItem('controllerUUID') || Math.random().toString(32).slice(2, 10)
      const peer = new Peer(uuid, getServerOptions())
      peer.on('open', () => {
        refreshConnectStatus()
        sessionStorage.setItem('controllerUUID', uuid)
      })
      handlePeer(peer)
      peerRef.current = peer
    })
    return () => {
      clearTimeout(timer)
      peerRef.current?.destroy()
    }
  }, [])

  return useCallback((roomId: string) => {
    if (peerRef.current) dialRoom(peerRef.current, roomId)
  }, [])
}
