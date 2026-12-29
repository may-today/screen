import { useStore } from '@nanostores/react'
import { RiArrowLeftSLine, RiArrowRightSLine, RiCloseLine, RiMenuLine } from '@remixicon/react'
import type { ComponentProps } from 'react'
import { ControlPopover } from '~/components/screen/control-popover'
import { Button } from '~/components/ui/button'
import { triggerAction } from '~/lib/coreState'
import { $extraView } from '~/stores/coreState'
import { $currentSongData } from '~/stores/data'

/** 平时压暗，避免在投屏上抢眼 */
function FloatButton(props: ComponentProps<typeof Button>) {
  return (
    <Button
      variant="outline"
      size="icon-lg"
      className="opacity-40 hover:opacity-100 focus-visible:opacity-100 aria-expanded:opacity-100"
      {...props}
    />
  )
}

export function FloatControlBar() {
  const extraView = useStore($extraView)
  const song = useStore($currentSongData)

  return (
    <div className="flex gap-2">
      {extraView ? (
        <FloatButton aria-label="关闭图片/文字" onClick={() => triggerAction({ type: 'set_extra', payload: null })}>
          <RiCloseLine />
        </FloatButton>
      ) : (
        song && (
          <>
            <FloatButton
              aria-label="上一句"
              onClick={() => triggerAction({ type: 'show_prev_next_line', payload: 'prev' })}
            >
              <RiArrowLeftSLine />
            </FloatButton>
            <FloatButton
              aria-label="下一句"
              onClick={() => triggerAction({ type: 'show_prev_next_line', payload: 'next' })}
            >
              <RiArrowRightSLine />
            </FloatButton>
          </>
        )
      )}
      <ControlPopover
        trigger={
          <FloatButton aria-label="控制面板">
            <RiMenuLine />
          </FloatButton>
        }
      />
    </div>
  )
}
