import { type PointerEvent, useCallback, useEffect, useRef, useState } from 'react'

/** 有操作时为 true，静止 3 秒后变为 false。把 handlers 放在页面容器上；方向键和翻页笔不算，翻句时按钮不会冒出来 */
export function useAwake() {
  const [awake, setAwake] = useState(true)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)

  const wake = useCallback(() => {
    setAwake(true)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setAwake(false), 3000)
  }, [])

  useEffect(() => {
    wake()
    return () => clearTimeout(timer.current)
  }, [wake])

  const handlers = {
    // 触屏要等点按结束：按下时就显示的话，同一次点按会按中刚出现的按钮
    onClick: wake,
    onPointerMove: (e: PointerEvent) => e.pointerType === 'mouse' && wake(),
    onFocus: wake,
  }
  return { awake, handlers }
}
