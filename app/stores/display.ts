import { atom, computed } from 'nanostores'
import type { DisplayChanges, DisplaySettings } from '~/types'

export const defaultDisplay: DisplaySettings = {
  fontScale: 1,
  lineHeight: 1.25,
  safeMargin: 0,
  showNextLine: false,
}

export const $displayChanges = atom<DisplayChanges>({})

export const $display = computed([$displayChanges], (changes) => {
  const values = Object.entries(changes).map(([key, change]) => [key, change.value])
  return { ...defaultDisplay, ...Object.fromEntries(values) } as DisplaySettings
})

export const applyDisplay = (changes: DisplayChanges, live: boolean) => {
  const current = $displayChanges.get()
  const accepted = Object.entries(changes).filter(
    ([key, change]) => live || change.updatedAt > (current[key as keyof DisplaySettings]?.updatedAt ?? 0)
  )
  $displayChanges.set({ ...current, ...Object.fromEntries(accepted) })
  try {
    localStorage.setItem('display', JSON.stringify($displayChanges.get()))
  } catch {}
}

export const loadDisplay = () => {
  try {
    $displayChanges.set(JSON.parse(localStorage.getItem('display') ?? '{}'))
  } catch {}
}
