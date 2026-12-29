import { useStore } from '@nanostores/react'
import { RiSkipForwardLine } from '@remixicon/react'
import { Button } from '~/components/ui/button'
import { playSetlistItem } from '~/lib/prompter'
import { cn } from '~/lib/utils'
import { $nextSetlistIndex, $setlist } from '~/stores/setlist'

export function NextSongButton({ className }: { className?: string }) {
  const { items } = useStore($setlist)
  const nextIndex = useStore($nextSetlistIndex)
  const next = items[nextIndex]

  if (!items.length) return null

  return (
    <Button
      variant="outline"
      disabled={!next}
      className={cn('justify-start', className)}
      onClick={() => playSetlistItem(next)}
    >
      <RiSkipForwardLine data-icon="inline-start" />
      {next ? (
        <>
          下一首
          <span className="min-w-0 flex-1 truncate text-left text-highlight">{next.song.title}</span>
          <span className="text-muted-foreground tabular-nums">
            {nextIndex + 1}/{items.length}
          </span>
        </>
      ) : (
        '歌单已到最后一首'
      )}
    </Button>
  )
}
