import { useStore } from '@nanostores/react'
import { type ComponentProps, Fragment, useLayoutEffect, useRef } from 'react'
import { cn } from '~/lib/utils'
import { $display } from '~/stores/display'

const minFontSize = 8

/** 按设置的字号显示，放不下时缩小到完整可见。heightShare 是它最多占用画面高度的比例 */
export function FitText({
  vmin,
  heightShare = 1,
  className,
  children,
  ...props
}: ComponentProps<'div'> & { vmin: number; heightShare?: number }) {
  const { fontScale, lineHeight } = useStore($display)
  const ref = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    const el = ref.current!
    const area = el.closest<HTMLElement>('[data-slot=screen-display]')!

    const fit = () => {
      const { paddingTop, paddingBottom } = getComputedStyle(area)
      const height = (area.clientHeight - parseFloat(paddingTop) - parseFloat(paddingBottom)) * heightShare
      const fits = (size: number) => {
        el.style.fontSize = `${size}px`
        return el.offsetHeight <= height && el.scrollWidth <= el.clientWidth
      }
      let high = Math.floor((Math.min(window.innerWidth, window.innerHeight) * vmin * fontScale) / 100)
      if (fits(high)) return
      let low = minFontSize
      while (high - low > 1) {
        const middle = Math.floor((low + high) / 2)
        if (fits(middle)) low = middle
        else high = middle
      }
      fits(low)
    }

    fit()
    // 画面尺寸、边距变化或字体载入后重新计算
    const observer = new ResizeObserver(fit)
    observer.observe(area)
    observer.observe(el)
    return () => observer.disconnect()
  })

  return (
    <div
      ref={ref}
      className={cn('text-center text-balance', className)}
      style={{ lineHeight }}
      {...props}
    >
      {typeof children === 'string' ? <Phrases text={children} /> : children}
    </div>
  )
}

/** 优先在空格处换行；单个短句放不进一行时均匀断开，不把最后一个字甩到下一行 */
function Phrases({ text }: { text: string }) {
  // 歌词里连续的空格存成了不换行空格，同样当作短句之间的间隔
  return text.split(/[ \u00a0]+/).map((phrase, index) => (
    <Fragment key={index}>
      {index > 0 && ' '}
      <span className="inline-block">{phrase}</span>
    </Fragment>
  ))
}
