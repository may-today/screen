import { useStore } from '@nanostores/react'
import { RiEyeOffLine } from '@remixicon/react'
import { PressedButton } from '~/components/common/pressed-button'
import { triggerAction } from '~/lib/coreState'
import { $blackScreen } from '~/stores/coreState'

export function BlackScreenButton({ className }: { className?: string }) {
  const blackScreen = useStore($blackScreen)

  return (
    <PressedButton
      pressed={blackScreen}
      className={className}
      onClick={() => triggerAction({ type: 'set_screen_off', payload: !blackScreen })}
    >
      <RiEyeOffLine data-icon="inline-start" />
      关屏
    </PressedButton>
  )
}
