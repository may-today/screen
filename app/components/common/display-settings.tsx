import { useStore } from '@nanostores/react'
import * as FieldPrimitive from '@ui-sdk/react/field'
import { Button } from '~/components/ui/button'
import { Field, FieldContent, FieldDescription, FieldGroup, FieldLabel, FieldTitle } from '~/components/ui/field'
import { Slider } from '~/components/ui/slider'
import { Switch } from '~/components/ui/switch'
import { updateDisplay } from '~/lib/prompter'
import { $display, defaultDisplay } from '~/stores/display'
import { $wakeLockStatus } from '~/stores/ui'

const sliders = [
  { key: 'fontScale', label: '字号', min: 0.5, max: 1.5, step: 0.05, format: { style: 'percent' } },
  { key: 'lineHeight', label: '行距', min: 1, max: 2, step: 0.05, format: { minimumFractionDigits: 2 } },
  { key: 'safeMargin', label: '安全边距', min: 0, max: 15, step: 1, format: { style: 'unit', unit: 'percent' } },
] as const

const wakeLockText = {
  pending: '正在开启',
  active: '已开启，此页面在前台时不会自动息屏',
  blocked: '未能开启，常见于省电模式。点一下页面会重试',
  unsupported: '此浏览器不支持，请在系统设置中关闭自动锁屏',
}

export function DisplaySettings() {
  const display = useStore($display)
  const wakeLockStatus = useStore($wakeLockStatus)

  return (
    <FieldGroup>
      {sliders.map(({ key, label, format, ...range }) => (
        // UI SDK 的 Field 负责把标签关联到滑杆
        <FieldPrimitive.Field key={key} render={<Field />}>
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
      <Field orientation="horizontal">
        <FieldContent>
          <FieldLabel htmlFor="display-next-line">显示下一句</FieldLabel>
          <FieldDescription>在当前句下方用小字预告</FieldDescription>
        </FieldContent>
        <Switch
          id="display-next-line"
          checked={display.showNextLine}
          onCheckedChange={(showNextLine) => updateDisplay({ showNextLine })}
        />
      </Field>
      <Field>
        <FieldTitle>本机屏幕常亮</FieldTitle>
        <FieldDescription>{wakeLockText[wakeLockStatus]}</FieldDescription>
      </Field>
      <Button variant="outline" onClick={() => updateDisplay(defaultDisplay)}>
        恢复默认显示
      </Button>
    </FieldGroup>
  )
}
