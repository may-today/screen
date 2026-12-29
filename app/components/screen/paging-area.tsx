import { useStore } from '@nanostores/react'
import { useEffect } from 'react'
import { triggerAction } from '~/lib/coreState'
import { $currentSongData } from '~/stores/data'

/** 翻页笔和脚踏板通常发送翻页键或方向键 */
const pagingKeys: Record<string, 'prev' | 'next'> = {
  ArrowLeft: 'prev',
  ArrowUp: 'prev',
  PageUp: 'prev',
  ArrowRight: 'next',
  ArrowDown: 'next',
  PageDown: 'next',
}

const handleKeyDown = (e: KeyboardEvent) => {
  const payload = pagingKeys[e.key]
  if (!payload || e.repeat || e.ctrlKey || e.metaKey || e.altKey || e.defaultPrevented) return
  // 控制面板和弹窗里的方向键留给里面的控件
  if ((e.target as Element).closest('[role=dialog]')) return
  e.preventDefault()
  triggerAction({ type: 'show_prev_next_line', payload })
}

/** 屏幕翻句：左右两侧的隐形翻页区供触屏和鼠标使用，方向键和翻页键供键盘、翻页笔使用。 */
export function PagingArea() {
  const hasSong = !!useStore($currentSongData)

  useEffect(() => {
    if (!hasSong) return
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [hasSong])

  if (!hasSong) return null

  return (
    <>
      <div
        aria-hidden
        className="absolute inset-y-20 left-0 w-[30vw]"
        onClick={() => triggerAction({ type: 'show_prev_next_line', payload: 'prev' })}
      />
      <div
        aria-hidden
        className="absolute inset-y-20 right-0 w-[30vw]"
        onClick={() => triggerAction({ type: 'show_prev_next_line', payload: 'next' })}
      />
    </>
  )
}
