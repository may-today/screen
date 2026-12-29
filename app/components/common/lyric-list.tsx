import { useStore } from '@nanostores/react'
import { RiCloseLine, RiEyeOffLine, RiPlayFill } from '@remixicon/react'
import { type ReactNode, useEffect, useLayoutEffect, useRef } from 'react'
import { Phrases } from '~/components/screen/fit-text'
import { Button } from '~/components/ui/button'
import { triggerAction } from '~/lib/coreState'
import { playSetlistItem } from '~/lib/prompter'
import { parseTime } from '~/lib/time'
import { cn } from '~/lib/utils'
import { $blackScreen, $currentLyricIndex, $currentTime, $extraView, $isTimerRunning } from '~/stores/coreState'
import { $currentLyricLine, $currentSongData, $currentTimelineData } from '~/stores/data'
import { $nextSetlistIndex, $setlist } from '~/stores/setlist'
import { $openPanel } from '~/stores/ui'
import type { TimelineData } from '~/types'

/** 手动滑动列表后，这段时间内不自动跟随，免得正要点的句子被移走 */
const browsingPause = 5000

// 当前句吸附在列表边缘时，它自己的位置会随滚动变，所以从前一行推算
const centerCurrent = (list: HTMLElement, behavior: ScrollBehavior) => {
  const current = list.querySelector<HTMLElement>('[aria-current]')
  if (!current) return
  const previous = current.previousElementSibling as HTMLElement | null
  const top = previous ? previous.offsetTop + previous.offsetHeight : 0
  list.scrollTo({ top: top - (list.clientHeight - current.offsetHeight) / 2, behavior })
}

export function LyricList() {
  const song = useStore($currentSongData)
  const timeline = useStore($currentTimelineData)
  const currentIndex = useStore($currentLyricIndex)
  const extraView = useStore($extraView)
  const blackScreen = useStore($blackScreen)
  const listRef = useRef<HTMLDivElement>(null)

  const browsedAt = useRef(0)
  const pauseFollowing = () => {
    browsedAt.current = Date.now()
  }
  const following = () => Date.now() - browsedAt.current > browsingPause

  useLayoutEffect(() => {
    browsedAt.current = 0
    centerCurrent(listRef.current!, 'instant')
  }, [timeline])

  useEffect(() => {
    if (following()) centerCurrent(listRef.current!, 'smooth')
  }, [currentIndex, extraView, blackScreen])

  // 面板打开、转屏或提示条出现时，列表高度会变，当前句仍要留在中间
  useEffect(() => {
    const list = listRef.current!
    const observer = new ResizeObserver(() => following() && centerCurrent(list, 'instant'))
    observer.observe(list)
    return () => observer.disconnect()
  }, [])

  return (
    <div
      ref={listRef}
      aria-label="歌词"
      role="group"
      className="relative min-h-0 min-w-0 flex-1 overflow-y-auto overscroll-contain [scrollbar-width:none]"
      onWheel={pauseFollowing}
      onTouchMove={pauseFollowing}
    >
      {song ? (
        [null, ...timeline].map((line) => {
          const index = line?.index ?? -1
          return index === currentIndex ? (
            <CurrentRow key={index} />
          ) : (
            <LyricRow key={index} line={line} title={song.title} />
          )
        })
      ) : (
        <>
          {(extraView || blackScreen) && <CurrentRow />}
          <NoSong />
        </>
      )}
    </div>
  )
}

const chorusMark = 'before:absolute before:inset-y-0 before:left-0 before:w-0.5 before:bg-highlight'
const rowPadding = 'pr-5 pl-5.5 wide:px-[clamp(1.5rem,4vw,4rem)]'

/** 空句是前奏或间奏 */
const LineText = ({ line }: { line: TimelineData }) =>
  line.data.text ? (
    <Phrases text={line.data.text} />
  ) : (
    <span className="text-[0.8em]">{line.index ? '间奏' : '前奏'}</span>
  )

function LyricRow({ line, title }: { line: TimelineData | null; title: string }) {
  return (
    <button
      type="button"
      className={cn(
        'relative flex min-h-11.5 w-full items-center gap-4 border-b border-hairline py-2.5 text-left text-[1.0625rem] text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset wide:text-[1.1875rem]',
        rowPadding,
        line?.data.isHighlight && chorusMark
      )}
      onClick={() => triggerAction({ type: 'set_lyric_index', payload: line?.index ?? -1 })}
    >
      <span className="flex-1">{line ? <LineText line={line} /> : title}</span>
      {line && line.startTime > 0 && <time className="text-xs tabular-nums">{parseTime(line.startTime)}</time>}
    </button>
  )
}

/** 屏幕上正在显示的内容，优先级和投屏画面一致：关屏 > 图片/文字 > 当前歌词 > 歌名 */
function CurrentRow() {
  const song = useStore($currentSongData)
  const line = useStore($currentLyricLine)
  const extraView = useStore($extraView)
  const blackScreen = useStore($blackScreen)
  const running = useStore($isTimerRunning)

  let content: ReactNode = line ? <LineText line={line} /> : song?.title
  if (extraView?.type === 'text') {
    content = <span className="line-clamp-4 text-2xl whitespace-pre-line">{extraView.data}</span>
  } else if (extraView) {
    content = <img src={extraView.data} alt="正在显示的图片" className="h-32 max-w-full rounded-md" />
  }

  return (
    <div
      aria-current="true"
      className={cn(
        'sticky inset-y-0 z-1 -mt-px flex min-h-26 items-center gap-4 border-y bg-secondary py-5 shadow-[inset_0_1px_#ffffff0d,0_6px_18px_#0006] wide:min-h-37.5 short:min-h-20 short:py-3.5',
        rowPadding,
        line?.data.isHighlight && !extraView && chorusMark
      )}
    >
      <div
        aria-live="polite"
        className={cn(
          'min-w-0 flex-1 text-3xl leading-[1.28] font-semibold text-balance wide:text-[clamp(2.125rem,3.4vw,3.25rem)]',
          blackScreen && 'font-normal text-muted-foreground'
        )}
      >
        {content}
      </div>
      {blackScreen ? (
        <Button
          variant="ghost"
          size="icon-lg"
          aria-label="已关屏，点按恢复显示"
          className="-mr-3 text-highlight"
          onClick={() => triggerAction({ type: 'set_screen_off', payload: false })}
        >
          <RiEyeOffLine />
        </Button>
      ) : extraView ? (
        <Button
          variant="ghost"
          size="icon-lg"
          aria-label={extraView.type === 'text' ? '撤下文字' : '撤下图片'}
          className="-mr-3"
          onClick={() => triggerAction({ type: 'set_extra', payload: null })}
        >
          <RiCloseLine />
        </Button>
      ) : (
        line &&
        line.startTime > 0 && (
          <time className="text-xs text-muted-foreground tabular-nums">{parseTime(line.startTime)}</time>
        )
      )}
      {running && <LineProgress />}
    </div>
  )
}

/** 自动播放时，当前句到下一句的进度 */
function LineProgress() {
  const time = useStore($currentTime)
  const timeline = useStore($currentTimelineData)
  const length = useStore($currentSongData)?.meta?.length
  const start = useStore($currentLyricLine)?.startTime ?? 0
  const end = timeline.find((line) => line.startTime > time)?.startTime ?? length ?? start + 20
  // 走向下一秒的位置，和 1 秒的过渡动画衔接成匀速
  const progress = Math.min(1, (time + 1 - start) / Math.max(1, end - start))

  return (
    <span
      aria-hidden
      className="absolute inset-x-0 -bottom-px h-0.5 origin-left bg-highlight transition-transform duration-1000 ease-linear"
      style={{ transform: `scaleX(${progress})` }}
    />
  )
}

function NoSong() {
  const next = useStore($setlist).items[useStore($nextSetlistIndex)]

  return (
    <div className="flex min-h-full flex-col items-center justify-center gap-3 p-4">
      {next && (
        <Button
          variant="ghost"
          className="h-auto min-h-14 max-w-full gap-3 text-3xl font-semibold whitespace-normal text-foreground"
          onClick={() => playSetlistItem(next)}
        >
          {next.song.title}
          <RiPlayFill className="size-6 text-highlight" />
        </Button>
      )}
      <Button variant="outline" className="wide:hidden" onClick={() => $openPanel.set('songs')}>
        选歌
      </Button>
    </div>
  )
}
