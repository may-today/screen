import { useSyncExternalStore } from 'react'

export type ConsoleLayout = 'phone' | 'short' | 'wide'

const getLayout = (): ConsoleLayout => {
  if (window.innerHeight < 520) return window.innerWidth >= 600 ? 'short' : 'phone'
  return window.innerWidth >= 980 ? 'wide' : 'phone'
}

const subscribe = (onChange: () => void) => {
  window.addEventListener('resize', onChange)
  return () => window.removeEventListener('resize', onChange)
}

/** phone：单栏加底部面板；short：矮横屏，歌词在左、按键在右；wide：三栏，面板常驻 */
export const useConsoleLayout = () => useSyncExternalStore(subscribe, getLayout, () => 'phone' as const)
