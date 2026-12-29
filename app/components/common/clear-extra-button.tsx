import { useStore } from '@nanostores/react'
import { RiCloseLine } from '@remixicon/react'
import { Button } from '~/components/ui/button'
import { triggerAction } from '~/lib/coreState'
import { $extraView } from '~/stores/coreState'

/** 一键撤下屏幕上的图片/文字，回到歌词 */
export function ClearExtraButton({ className }: { className?: string }) {
  const extraView = useStore($extraView)

  if (!extraView) return null

  return (
    <Button className={className} onClick={() => triggerAction({ type: 'set_extra', payload: null })}>
      <RiCloseLine data-icon="inline-start" />
      {extraView.type === 'text' ? '清除文字' : '清除图片'}
    </Button>
  )
}
