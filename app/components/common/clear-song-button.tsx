import { useStore } from '@nanostores/react'
import { RiCloseLine } from '@remixicon/react'
import { Button } from '~/components/ui/button'
import { triggerAction } from '~/lib/coreState'
import { $currentSongData } from '~/stores/data'

export function ClearSongButton({ className }: { className?: string }) {
  const song = useStore($currentSongData)

  if (!song) return null

  return (
    <Button variant="ghost" className={className} onClick={() => triggerAction({ type: 'set_id', payload: null })}>
      <RiCloseLine data-icon="inline-start" />
      清除
    </Button>
  )
}
