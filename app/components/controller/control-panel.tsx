import { useStore } from '@nanostores/react'
import { RiArrowDownLine, RiArrowUpLine, RiPlayListLine } from '@remixicon/react'
import { AutoPlayButton } from '~/components/common/auto-play-button'
import { BlackScreenButton } from '~/components/common/black-screen-button'
import { ClearExtraButton } from '~/components/common/clear-extra-button'
import { ClearSongButton } from '~/components/common/clear-song-button'
import { ExtraViewDialog } from '~/components/common/extra-view-dialog'
import { FavButton } from '~/components/common/fav-button'
import { NextSongButton } from '~/components/common/next-song-button'
import { SongTitle } from '~/components/common/song-title'
import { TimerButton } from '~/components/common/timer-button'
import { Button } from '~/components/ui/button'
import { triggerAction } from '~/lib/coreState'
import { $extraView } from '~/stores/coreState'
import { $currentLyricLine } from '~/stores/data'
import { $sidebarOpen } from '~/stores/ui'

export function ControlPanel() {
  const currentLyricLine = useStore($currentLyricLine)
  const extraView = useStore($extraView)

  return (
    <div className="flex shrink-0 flex-col gap-2 border-t p-3">
      <NextSongButton className="h-11" />
      <div className="flex gap-2">
        <Button variant="outline" className="h-11 min-w-0 flex-1 justify-start" onClick={() => $sidebarOpen.set(true)}>
          <RiPlayListLine data-icon="inline-start" />
          <SongTitle />
        </Button>
        <ClearSongButton className="h-11" />
        <AutoPlayButton className="h-11" />
      </div>
      <div className="flex gap-2">
        <div className="flex min-w-0 flex-1 flex-col gap-2">
          <div className="flex gap-2">
            <ExtraViewDialog className="h-11 flex-1" />
            <BlackScreenButton className="h-11 flex-1" />
          </div>
          <div className="flex h-11 items-center">
            <p className="line-clamp-2 px-1 text-sm text-muted-foreground">
              {extraView ? (extraView.type === 'text' ? extraView.data : '正在显示图片') : currentLyricLine?.data.text}
            </p>
          </div>
          <div className="flex justify-end">
            <ClearExtraButton className="h-11" />
            {!extraView && (
              <>
                <TimerButton className="h-11" />
                <FavButton className="size-11" />
              </>
            )}
          </div>
        </div>
        <div className="flex w-24 flex-col gap-2">
          <Button
            variant="outline"
            className="h-11"
            aria-label="上一句"
            onClick={() => triggerAction({ type: 'show_prev_next_line', payload: 'prev' })}
          >
            <RiArrowUpLine />
          </Button>
          <Button
            variant="secondary"
            className="h-auto flex-1"
            aria-label="下一句"
            onClick={() => triggerAction({ type: 'show_prev_next_line', payload: 'next' })}
          >
            <RiArrowDownLine className="size-9" />
          </Button>
        </div>
      </div>
    </div>
  )
}
