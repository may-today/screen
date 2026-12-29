import { useStore } from '@nanostores/react'
import { RiPauseLine, RiPlayLine } from '@remixicon/react'
import { Button } from '~/components/ui/button'
import { triggerAction } from '~/lib/coreState'
import { parseTime } from '~/lib/time'
import { $autoPlay, $currentTime, $isTimerRunning } from '~/stores/coreState'

/** 自动播放的计时，图标表示当前状态，点击在播放和暂停之间切换 */
export function TimerButton({ className }: { className?: string }) {
  const autoPlay = useStore($autoPlay)
  const currentTime = useStore($currentTime)
  const isTimerRunning = useStore($isTimerRunning)

  if (!autoPlay) return null

  return (
    <Button
      variant={isTimerRunning ? 'ghost' : 'secondary'}
      className={className}
      title={isTimerRunning ? '暂停计时' : '继续计时'}
      onClick={() => triggerAction({ type: 'set_start_pause', payload: isTimerRunning ? 'pause' : 'start' })}
    >
      {isTimerRunning ? <RiPlayLine data-icon="inline-start" /> : <RiPauseLine data-icon="inline-start" />}
      {!isTimerRunning && '已暂停'}
      <span className="tabular-nums">{parseTime(currentTime)}</span>
    </Button>
  )
}
