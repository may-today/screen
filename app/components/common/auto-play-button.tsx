import { useStore } from '@nanostores/react'
import { RiTimerFlashLine, RiTimerLine } from '@remixicon/react'
import { PressedButton } from '~/components/common/pressed-button'
import { Popover, PopoverContent, PopoverTrigger } from '~/components/ui/popover'
import { triggerAction } from '~/lib/coreState'
import { $autoPlay } from '~/stores/coreState'
import { $currentSongData, $supportsAutoPlay } from '~/stores/data'

export function AutoPlayButton({ className }: { className?: string }) {
  const autoPlay = useStore($autoPlay)
  const hasSong = !!useStore($currentSongData)
  const supported = useStore($supportsAutoPlay)

  if (hasSong && !supported) {
    return (
      <Popover>
        <PopoverTrigger render={<PressedButton pressed={false} className={className} />}>
          <RiTimerLine data-icon="inline-start" className="opacity-50" />
          <span className="opacity-50">自动播放</span>
        </PopoverTrigger>
        <PopoverContent side="top" align="end" className="w-auto">
          当前歌曲不支持自动播放
        </PopoverContent>
      </Popover>
    )
  }

  return (
    <PressedButton
      pressed={autoPlay}
      disabled={!hasSong}
      className={className}
      onClick={() => triggerAction({ type: 'set_auto_play', payload: !autoPlay })}
    >
      {autoPlay ? <RiTimerFlashLine data-icon="inline-start" /> : <RiTimerLine data-icon="inline-start" />}
      自动播放
    </PressedButton>
  )
}
