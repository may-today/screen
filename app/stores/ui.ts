import { atom } from 'nanostores'

export const $sidebarOpen = atom(false)
export const $statusText = atom('')
export const $connectionDialogOpen = atom(true)
export const $wakeLockStatus = atom<'pending' | 'active' | 'blocked' | 'unsupported'>('pending')
