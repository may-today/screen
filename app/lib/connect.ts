import { Peer, type DataConnection, type PeerOptions } from 'peerjs'
import { $connectErrorMessage, $connectStatus, $serverStatus } from '~/stores/connect'
import type { StateAction } from '~/types'

export const getServerOptions = () => {
  const customPeerHost = getCustomPeerHost()
  if (customPeerHost?.includes(':')) {
    const [host, port] = customPeerHost.split(':')
    const isIp = host.split('.').length === 4
    return {
      host,
      port: Number(port),
      secure: !isIp,
      config: import.meta.env.PUBLIC_STUN_HOST
        ? {
            iceServers: [
              { url: import.meta.env.PUBLIC_STUN_HOST },
              {
                url: import.meta.env.PUBLIC_TURN_HOST,
                username: import.meta.env.PUBLIC_TURN_USERNAME,
                credential: import.meta.env.PUBLIC_TURN_PASSWORD,
              },
            ],
          }
        : undefined,
    } as PeerOptions
  }
  return {
    host: 'peer.ddiu.site',
    port: 443,
    secure: true,
  } as PeerOptions
}

export const getCustomPeerHost = () => {
  return sessionStorage.getItem('peerServer')
}

const setCustomPeerHost = (host: string | null) => {
  if (!host) {
    sessionStorage.removeItem('peerServer')
    location.reload()
  } else if (host?.includes(':')) {
    sessionStorage.setItem('peerServer', host)
    location.reload()
  }
}

export const promptCustomPeerHost = () => {
  setCustomPeerHost(prompt('更换一个 Peer 服务器，请确保两端的服务器一致。', getCustomPeerHost() || ''))
}

// ---- 扫码配对 ----

/** 屏幕二维码里的链接。用了自定义服务器时一并带上，否则扫码的手机会去默认服务器上找 */
export const getPairLink = (roomId: string) => {
  const params = new URLSearchParams({ room: roomId })
  const customPeerHost = getCustomPeerHost()
  if (customPeerHost) params.set('peer', customPeerHost)
  return `${location.origin}/controller?${params}`
}

/** 读出链接里的屏幕 ID，并从地址栏去掉，刷新页面时不会重复连接 */
export const takePairLink = () => {
  const params = new URLSearchParams(location.search)
  const roomId = params.get('room')
  if (!roomId) return null
  history.replaceState(history.state, '', location.pathname)
  if (!/^\d{6}$/.test(roomId)) return null
  const peerHost = params.get('peer')
  if (peerHost?.includes(':')) sessionStorage.setItem('peerServer', peerHost)
  else sessionStorage.removeItem('peerServer')
  return roomId
}

// ---- 数据通道 ----

/** closed：通道断开；not-found：服务器说对方不在线；timeout：一直没能建立直连 */
export type EndReason = 'closed' | 'not-found' | 'timeout'

// Includes pending channels so a second pairing cannot start another dial.
const channels = new Map<string, { conn: DataConnection; finish: (reason: EndReason) => void }>()
const seen = new Set<string>()
const sender = Math.random().toString(36).slice(2)
let sequence = 0

const remember = (id: string) => {
  seen.add(id)
  if (seen.size > 4096) seen.delete(seen.values().next().value!)
}

const stamp = (action: StateAction): StateAction => {
  const messageId = sender + '-' + ++sequence
  remember(messageId)
  return { ...action, messageId }
}

const broadcast = (action: StateAction, except?: string) => {
  for (const [id, { conn }] of channels) {
    if (conn.open && id !== except) conn.send(action)
  }
}

/** 发给所有已连接的设备 */
export const sendAction = (action: StateAction, except?: string) => broadcast(stamp(action), except)

/** 只发给一台设备 */
export const sendTo = (id: string, action: StateAction) => {
  const conn = channels.get(id)?.conn
  if (conn?.open) conn.send(stamp(action))
}

export const hasOpenChannel = () => Array.from(channels.values()).some(({ conn }) => conn.open)

export const refreshConnectStatus = () => {
  const server = $serverStatus.get()
  if (hasOpenChannel()) $connectStatus.set('connected')
  else if (channels.size) $connectStatus.set('connecting')
  else $connectStatus.set(server === 'ready' ? 'ready' : server === 'connecting' ? 'not-ready' : 'error')
}

export const trackChannel = (
  conn: DataConnection,
  onOpen: () => void,
  /** 返回 true 表示消息有效，要转发给其他设备 */
  onData: (action: StateAction) => boolean,
  onEnd: (reason: EndReason) => void
) => {
  const current = () => channels.get(conn.peer)?.conn === conn
  const finish = (reason: EndReason) => {
    if (!current()) return
    clearTimeout(timeout)
    channels.delete(conn.peer)
    conn.close()
    onEnd(reason)
    refreshConnectStatus()
  }
  const timeout = setTimeout(() => finish('timeout'), 15000)
  channels.set(conn.peer, { conn, finish })
  refreshConnectStatus()
  conn.on('open', () => {
    clearTimeout(timeout)
    if (!current()) return conn.close()
    onOpen()
    refreshConnectStatus()
  })
  conn.on('close', () => finish('closed'))
  conn.on('error', () => finish(conn.open ? 'closed' : 'timeout'))
  conn.on('data', (data) => {
    if (!current()) return
    const action = data as StateAction
    const id = action.messageId
    if (id && seen.has(id)) return
    if (id) remember(id)
    if (!onData(action)) return
    if (id) broadcast(action, conn.peer)
    else sendAction(action, conn.peer)
  })
}

export const hasChannel = (id: string) => channels.has(id)

export const closeChannel = (id: string) => channels.get(id)?.finish('closed')

/** 有通道正在建立。此时不能断开服务器，否则握手会中断。 */
export const isDialing = () => Array.from(channels.values()).some(({ conn }) => !conn.open)

/** 还没发出去的数据量，大图片在慢网络上要传一阵子 */
export const pendingBytes = (id: string) => {
  const conn = channels.get(id)?.conn as (DataConnection & { bufferSize?: number }) | undefined
  return (conn?.dataChannel?.bufferedAmount ?? 0) + (conn?.bufferSize ?? 0)
}

// ---- 配对服务器 ----

const fatalErrorMessage: Record<string, string> = {
  'browser-incompatible': '当前浏览器不支持连接功能，请尝试更换浏览器或使用单机模式。',
  'invalid-id': '设备 ID 无效，请刷新页面重试。',
  'invalid-key': '配对服务器拒绝了连接，请更换 Peer 服务器。',
  'ssl-unavailable': '配对服务器不支持加密连接，请更换 Peer 服务器。',
}

/**
 * 保持和配对服务器的连接，断开后一直重试，包括 PeerJS 首次连接失败后销毁 Peer 的情况。
 * 已建立的数据通道不经过服务器，重连服务器时不受影响。
 */
export const startPeer = ({
  getId,
  onOpen,
  onConnection,
  onIdTaken,
}: {
  getId: () => string
  onOpen: (id: string) => void
  onConnection?: (conn: DataConnection) => void
  onIdTaken?: () => void
}) => {
  let peer: Peer | undefined
  let timer: ReturnType<typeof setTimeout> | undefined
  let failures = 0
  let opened = false
  let stopped = false

  const setServerStatus = (status: ReturnType<typeof $serverStatus.get>) => {
    $serverStatus.set(status)
    refreshConnectStatus()
  }

  const create = () => {
    const created = new Peer(getId(), getServerOptions())
    created.on('open', (id) => {
      if (created !== peer || created.destroyed) return
      clearTimeout(timer)
      failures = 0
      opened = true
      setServerStatus('ready')
      onOpen(id)
    })
    created.on('connection', (conn) => onConnection?.(conn))
    created.on('disconnected', () => {
      if (stopped || created !== peer) return
      clearTimeout(timer)
      timer = setTimeout(connect, Math.min(500 * 2 ** failures, 5000))
      failures++
    })
    created.on('error', (err) => {
      if (stopped || created !== peer) return
      if (err.type === 'peer-unavailable') {
        const id = err.message.match(/^Could not connect to peer (.+)$/)?.[1]
        const channel = id && channels.get(id)
        if (channel && !channel.conn.open) channel.finish('not-found')
        return
      }
      console.log('peer error', err)
      if (err.type in fatalErrorMessage) {
        stop()
        setServerStatus('failed')
        $connectErrorMessage.set(fatalErrorMessage[err.type])
      } else if (err.type === 'unavailable-id') {
        onIdTaken?.()
        setServerStatus('id-taken')
      } else if (!created.open && $serverStatus.get() !== 'id-taken') {
        setServerStatus('retrying')
      }
    })
    return created
  }

  // destroy 会关掉所有数据通道，登记成功过的 Peer 只能断开重连
  const giveUp = () => (opened ? peer?.disconnect() : peer?.destroy())

  const connect = () => {
    clearTimeout(timer)
    if (stopped || peer?.open) return
    if (peer?.disconnected && !peer.destroyed) peer.reconnect()
    else {
      opened = false
      peer = create()
    }
    // 服务器一直不应答时 PeerJS 不会报错
    timer = setTimeout(() => {
      setServerStatus('retrying')
      giveUp()
    }, 10000)
  }

  /** 断开服务器后重新登记，已建立的数据通道不受影响 */
  const refresh = () => {
    if (!peer) return
    if (peer.disconnected) connect()
    else if (peer.open) peer.disconnect()
    else giveUp()
  }
  const stop = () => {
    stopped = true
    clearTimeout(timer)
    window.removeEventListener('online', refresh)
    peer?.destroy()
  }

  window.addEventListener('online', refresh)
  // 延后一个任务再创建：StrictMode 会立刻卸载重挂一次，不能让服务器上留下两个 Peer
  timer = setTimeout(connect)

  return {
    isOpen: () => !!peer?.open,
    connect: (id: string) => (peer?.open ? peer.connect(id, { reliable: true }) : undefined),
    refresh,
    stop,
  }
}
