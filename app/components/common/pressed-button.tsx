import type { ComponentProps } from 'react'
import { Button } from '~/components/ui/button'

/** 开关按钮。按下时用实心主色，在暗场里也能一眼看出“关屏”这类状态。 */
export function PressedButton({ pressed, ...props }: ComponentProps<typeof Button> & { pressed: boolean }) {
  return <Button variant={pressed ? 'default' : 'outline'} aria-pressed={pressed} {...props} />
}
