import { useStore } from '@nanostores/react'
import { triggerAction } from '~/lib/coreState'
import { $currentSongData } from '~/stores/data'

/** 屏幕左右两侧的隐形翻页区，供触屏和鼠标使用；键盘和读屏使用右下角的按钮。 */
export function PagingArea() {
  const song = useStore($currentSongData)

  if (!song) return null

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
