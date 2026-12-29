import { useStore } from '@nanostores/react'
import { AnimatePresence, domAnimation, LazyMotion } from 'motion/react'
import * as m from 'motion/react-m'
import { FitText } from '~/components/screen/fit-text'
import { $blackScreen, $currentSongId, $extraView } from '~/stores/coreState'
import { $currentLyricLine, $currentSongData, $nextLyricLine } from '~/stores/data'
import { $display } from '~/stores/display'
import type { ExtraView, SongDetail } from '~/types'

const fade = {
  initial: { opacity: 0 },
  animate: { opacity: 1 },
  exit: { opacity: 0 },
  transition: { duration: 0.1 },
}

const slide = {
  initial: { opacity: 0.4, x: 10 },
  animate: { opacity: 1, x: 0, transition: { delay: 0.05, duration: 0.3, ease: [0.25, 0.1, 0.25, 1] as const } },
  exit: { opacity: 0.4, x: -10, transition: { duration: 0.1 } },
}

/** 投屏画面，优先级：关屏 > 图片/文字 > 当前歌词 > 歌曲封面 */
export function ScreenDisplay() {
  const blackScreen = useStore($blackScreen)
  const extraView = useStore($extraView)
  const songId = useStore($currentSongId)
  const song = useStore($currentSongData)
  const lyricLine = useStore($currentLyricLine)
  const nextLine = useStore($nextLyricLine)
  const { safeMargin, showNextLine } = useStore($display)

  // 文字避开底部的控制按钮，图片仍铺满
  const paddingBottom = extraView?.type === 'image' ? `${safeMargin}vmin` : `max(${safeMargin}vmin, 3rem)`

  const renderView = () => {
    if (blackScreen) return null
    if (extraView) {
      return (
        <m.div key="extra" className="flex size-full items-center justify-center" {...fade}>
          <ExtraContent view={extraView} />
        </m.div>
      )
    }
    if (lyricLine) {
      return (
        <m.div key={`lyric-${songId}-${lyricLine.index}`} {...slide}>
          {/* 空句也占一行，下一句的位置不会跳 */}
          <FitText vmin={24} heightShare={showNextLine ? 0.7 : 1} className="min-h-[1lh] font-bold">
            {lyricLine.data.text}
          </FitText>
          {showNextLine && (
            <FitText vmin={12} heightShare={0.3} className="opacity-50">
              {nextLine?.data.text}
            </FitText>
          )}
        </m.div>
      )
    }
    if (song) {
      return (
        <m.div key="cover" {...fade}>
          <SongCover song={song} />
        </m.div>
      )
    }
    return null
  }

  return (
    <div
      data-slot="screen-display"
      className="size-full overflow-hidden"
      style={{ padding: `${safeMargin}vmin ${safeMargin}vmin ${paddingBottom}` }}
    >
      <LazyMotion features={domAnimation} strict>
        <AnimatePresence mode="wait">{renderView()}</AnimatePresence>
      </LazyMotion>
    </div>
  )
}

function ExtraContent({ view }: { view: NonNullable<ExtraView> }) {
  if (view.type === 'text') {
    return (
      <FitText vmin={24} className="self-start font-bold">
        {view.data}
      </FitText>
    )
  }
  return <img className="h-full max-w-full object-contain" src={view.data} alt="" />
}

function SongCover({ song }: { song: SongDetail }) {
  return (
    <FitText vmin={28}>
      {!!song.meta?.year && <p className="text-[0.57em]">{song.meta.year}</p>}
      <p className="font-bold">{song.meta?.showTitle || song.title}</p>
      {song.meta?.artist && <p className="text-[0.57em] opacity-70">{song.meta.artist}</p>}
    </FitText>
  )
}
