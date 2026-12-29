import { useStore } from '@nanostores/react'
import { RiArrowGoBackLine } from '@remixicon/react'
import * as FieldPrimitive from '@ui-sdk/react/field'
import type { ReactNode } from 'react'
import { PanelHeader } from '~/components/common/console'
import { Projection } from '~/components/screen/projection'
import { Button } from '~/components/ui/button'
import { Field, FieldGroup, FieldLabel } from '~/components/ui/field'
import { Slider } from '~/components/ui/slider'
import { Switch } from '~/components/ui/switch'
import { updateDisplay } from '~/lib/prompter'
import { $currentLyricLine, $currentSongData, $nextLyricLine } from '~/stores/data'
import { $display, defaultDisplay } from '~/stores/display'
import { $wakeLockStatus } from '~/stores/ui'

const sliders = [
  { key: 'fontScale', label: '字号', min: 0.5, max: 1.5, step: 0.05, format: { style: 'percent' } },
  { key: 'lineHeight', label: '行距', min: 1, max: 2, step: 0.05, format: { minimumFractionDigits: 2 } },
  { key: 'safeMargin', label: '边距', min: 0, max: 15, step: 1, format: { style: 'unit', unit: 'percent' } },
] as const

export function DisplayPanel({ closeButton }: { closeButton?: ReactNode }) {
  const display = useStore($display)

  return (
    <section aria-label="显示" className="flex min-h-0 flex-col wide:border-t">
      <PanelHeader>
        <h2 className="flex-1 text-base font-semibold">显示</h2>
        <Button
          variant="ghost"
          size="icon-lg"
          aria-label="恢复默认显示"
          title="恢复默认显示"
          onClick={() => updateDisplay(defaultDisplay)}
        >
          <RiArrowGoBackLine />
        </Button>
        {closeButton}
      </PanelHeader>
      <FieldGroup className="gap-3 overflow-y-auto p-5 pt-3">
        <Preview />
        {sliders.map(({ key, label, format, ...range }) => (
          // UI SDK 的 Field 负责把标签关联到滑杆
          <FieldPrimitive.Field key={key} render={<Field className="gap-1 border-t border-hairline pt-3" />}>
            <div className="flex justify-between">
              <FieldPrimitive.FieldLabel render={<FieldLabel />}>{label}</FieldPrimitive.FieldLabel>
              <span className="text-muted-foreground tabular-nums">
                {new Intl.NumberFormat('zh-CN', format).format(display[key])}
              </span>
            </div>
            <Slider
              {...range}
              format={format}
              value={[display[key]]}
              onValueChange={(value) => updateDisplay({ [key]: Array.isArray(value) ? value[0] : value })}
            />
          </FieldPrimitive.Field>
        ))}
        <Field orientation="horizontal" className="border-t border-hairline pt-3">
          <FieldLabel htmlFor="display-next-line" className="min-h-8 flex-1">
            下一句
          </FieldLabel>
          <Switch
            id="display-next-line"
            checked={display.showNextLine}
            onCheckedChange={(showNextLine) => updateDisplay({ showNextLine })}
          />
        </Field>
        <WakeLockWarning />
      </FieldGroup>
    </section>
  )
}

/** 大屏效果预览。没有歌词时用一句真实歌词示意 */
function Preview() {
  const song = useStore($currentSongData)
  const line = useStore($currentLyricLine)
  const nextLine = useStore($nextLyricLine)

  return (
    <div
      aria-hidden
      className="aspect-video w-full shrink-0 self-center short:w-64 overflow-hidden rounded-lg border bg-black text-white"
    >
      {song ? (
        <Projection
          song={song}
          line={line && { key: String(line.index), text: line.data.text }}
          nextText={nextLine?.data.text}
        />
      ) : (
        <Projection line={{ key: 'sample', text: '我和我最后的倔强' }} nextText="握紧双手绝对不放" />
      )}
    </div>
  )
}

const wakeLockWarnings = {
  blocked: '屏幕常亮未能开启，常见于省电模式',
  unsupported: '此浏览器不支持屏幕常亮，请关闭系统的自动锁屏',
}

function WakeLockWarning() {
  const status = useStore($wakeLockStatus)
  if (status !== 'blocked' && status !== 'unsupported') return null
  return <p className="border-t border-hairline pt-3 text-destructive">{wakeLockWarnings[status]}</p>
}
