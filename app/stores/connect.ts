import { atom } from 'nanostores'
import { $statusText } from './ui'
import type { ConnectStatus, RoomPhase, ServerStatus } from '~/types'

export const $roomId = atom<string | null>(null)
export const $roomIdList = atom<string[]>([])
export const $connectStatus = atom<ConnectStatus>('not-ready')
export const $connectErrorMessage = atom<string | null>(null)
export const $roomStatus = atom(new Map<string, RoomPhase>())
export const $serverStatus = atom<ServerStatus>('connecting')

export const setConnectStatus = (status: ConnectStatus) => {
  $connectStatus.set(status)
  const statusText = getStatusTextByStatus(status)
  $statusText.set(statusText)
}

export const getStatusTextByStatus = (status: ConnectStatus) => {
  return {
    'not-ready': '初始化中',
    ready: '未连接',
    connecting: '正在连接',
    connected: '已连接',
    error: '连接失败',
  }[status]
}

/** 失败是指需要有人留意，其中 lost 仍在自动重连 */
export const roomPhaseInfo: Record<RoomPhase, { tone: 'busy' | 'ok' | 'failed'; label: string; hint?: string }> = {
  waiting: { tone: 'busy', label: '等待配对服务器' },
  connecting: { tone: 'busy', label: '正在连接' },
  retrying: { tone: 'busy', label: '没连上，正在重试', hint: '可以先核对 ID' },
  syncing: { tone: 'busy', label: '正在同步' },
  synced: { tone: 'ok', label: '已同步' },
  unresponsive: { tone: 'failed', label: '没有响应', hint: '画面可能停在旧内容' },
  outdated: { tone: 'failed', label: '页面版本较旧', hint: '无法确认是否同步，请刷新这块屏幕' },
  lost: { tone: 'failed', label: '已断开', hint: '正在自动重连，画面可能停在旧内容' },
  'not-found': { tone: 'failed', label: '找不到屏幕', hint: '请核对 ID 和屏幕页，都没问题就稍后重试' },
  unreachable: { tone: 'failed', label: '无法直连', hint: '请让两台设备连到同一个网络' },
}
