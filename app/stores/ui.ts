import { atom } from 'nanostores'

export type PanelName = 'songs' | 'insert' | 'display' | 'screens'

/** 手机上从底部升起的面板；三栏布局里面板常驻，不受它控制 */
export const $openPanel = atom<PanelName | null>(null)
export const $connectionDialogOpen = atom(false)
/** 屏幕端的控制面板 */
export const $controlDrawerOpen = atom(false)
export const $wakeLockStatus = atom<'pending' | 'active' | 'blocked' | 'unsupported'>('pending')
