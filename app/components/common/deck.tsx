import { useStore } from '@nanostores/react'
import {
  RiArrowDownLine,
  RiArrowUpLine,
  RiEyeOffLine,
  RiFontSize,
  RiImageLine,
  RiPauseFill,
  RiPlayFill,
  RiSkipForwardFill,
} from '@remixicon/react'
import { Button } from '~/components/ui/button'
import { ButtonGroup } from '~/components/ui/button-group'
import { toast } from '~/components/ui/toast'
import { triggerAction } from '~/lib/coreState'
import { playSetlistItem } from '~/lib/prompter'
import { parseTime } from '~/lib/time'
import { cn } from '~/lib/utils'
import { $blackScreen, $currentLyricIndex, $currentTime, $extraView, $isTimerRunning } from '~/stores/coreState'
import { $currentSongData, $currentTimelineData, $supportsAutoPlay } from '~/stores/data'
import { $nextSetlistIndex, $setlist, $setlistItemId, isSameSong } from '~/stores/setlist'
import { $openPanel } from '~/stores/ui'

/** 底部操作区：歌曲、开关、翻句 */
export function Deck() {
  return (
    <div
      data-slot="deck"
      className="flex shrink-0 flex-col gap-2.5 border-t bg-card p-3 pb-3.5 shadow-[inset_0_1px_#ffffff0a] short:w-75 short:justify-end short:overflow-y-auto short:border-t-0 short:border-l wide:px-[clamp(1rem,3vw,2.5rem)] wide:pb-4.5"
    >
      <SongBar />
      {/* 三栏时最后一个按钮隐藏，圆角要补给它前面的 */}
      <ButtonGroup className="w-full *:flex-1 wide:[&>:nth-child(3)]:rounded-r-lg!">
        <AutoPlayButton />
        <PanelButton panel="insert" />
        <BlackScreenButton />
        <PanelButton panel="display" />
      </ButtonGroup>
      <LineButtons />
    </div>
  )
}

const dockButton = 'wide:h-11 wide:flex-row wide:gap-2 wide:text-sm'

function SongBar() {
  const song = useStore($currentSongData)
  const { items } = useStore($setlist)
  const itemId = useStore($setlistItemId)
  const next = items[useStore($nextSetlistIndex)]
  const lineCount = useStore($currentTimelineData).length
  const index = useStore($currentLyricIndex)
  const lastLine = !!song && index >= lineCount - 1
  // 插播歌单外的歌时，歌单位置停在原处，但当前歌曲不是那一首
  const position = song ? items.findIndex((item) => item.id === itemId && isSameSong(item.song, song)) : -1

  return (
    <div className="flex gap-2">
      <Button
        variant="outline"
        size="lg"
        title="选歌"
        className="min-w-0 flex-1 justify-start bg-well bg-none shadow-pressed wide:pointer-events-none"
        onClick={() => $openPanel.set('songs')}
      >
        <span className="truncate text-base font-semibold text-foreground">{song?.title ?? '选歌'}</span>
        {position >= 0 && (
          <span className="text-xs font-normal text-muted-foreground tabular-nums">
            {position + 1}/{items.length}
          </span>
        )}
      </Button>
      {next && (
        <Button
          variant="outline"
          size="lg"
          aria-label={`下一首：${next.song.title}`}
          title={`下一首：${next.song.title}`}
          className={cn('max-w-[46%] min-w-0 text-sm', lastLine && 'border-highlight text-highlight')}
          onClick={() => playSetlistItem(next)}
        >
          <span className="truncate">{next.song.title}</span>
          <RiSkipForwardFill data-icon="inline-end" />
        </Button>
      )}
    </div>
  )
}

function AutoPlayButton() {
  const running = useStore($isTimerRunning)
  const currentTime = useStore($currentTime)
  const hasSong = !!useStore($currentSongData)
  const supported = useStore($supportsAutoPlay)

  const handleClick = () => {
    if (supported) triggerAction({ type: 'set_auto_play', payload: !running })
    else toast('这首歌没有时间轴，不能自动播放')
  }

  return (
    <Button
      variant="outline"
      size="stack"
      aria-label={running ? '暂停' : '自动播放'}
      aria-pressed={running}
      disabled={!hasSong}
      className={cn(dockButton, hasSong && !supported && 'text-disabled')}
      onClick={handleClick}
    >
      {running ? <RiPauseFill /> : <RiPlayFill />}
      {running ? <span className="tabular-nums">{parseTime(currentTime)}</span> : '自动播放'}
    </Button>
  )
}

function BlackScreenButton() {
  const blackScreen = useStore($blackScreen)

  return (
    <Button
      variant="outline"
      size="stack"
      aria-pressed={blackScreen}
      className={dockButton}
      onClick={() => triggerAction({ type: 'set_screen_off', payload: !blackScreen })}
    >
      <RiEyeOffLine />
      关屏
    </Button>
  )
}

const panelButtons = {
  insert: { label: '插播', icon: RiImageLine },
  display: { label: '显示', icon: RiFontSize },
}

function PanelButton({ panel }: { panel: keyof typeof panelButtons }) {
  const extraView = useStore($extraView)
  const { label, icon: Icon } = panelButtons[panel]

  return (
    <Button
      variant="outline"
      size="stack"
      aria-pressed={panel === 'insert' ? !!extraView : undefined}
      className="wide:hidden"
      onClick={() => $openPanel.set(panel)}
    >
      <Icon />
      {label}
    </Button>
  )
}

function LineButtons() {
  const hasSong = !!useStore($currentSongData)
  const lineCount = useStore($currentTimelineData).length
  const index = useStore($currentLyricIndex)

  return (
    <div className="flex h-22 gap-2 wide:h-19">
      <Button
        variant="outline"
        size="stack"
        className="h-full flex-1"
        disabled={!hasSong || index < 0}
        onClick={() => triggerAction({ type: 'show_prev_next_line', payload: 'prev' })}
      >
        <RiArrowUpLine />
        上一句
      </Button>
      <Button
        variant="secondary"
        size="stack"
        className="h-full flex-[2.6]"
        disabled={!hasSong || index >= lineCount - 1}
        onClick={() => triggerAction({ type: 'show_prev_next_line', payload: 'next' })}
      >
        <RiArrowDownLine className="size-7" />
        下一句
      </Button>
    </div>
  )
}
