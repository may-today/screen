import { useStore } from '@nanostores/react'
import { $currentSongData } from '~/stores/data'

export function SongTitle() {
  const song = useStore($currentSongData)

  if (!song) return <span className="text-muted-foreground">当前无歌曲</span>

  return (
    <span className="truncate">
      {song.title}
      {song.meta?.artist && <span className="text-muted-foreground"> - {song.meta.artist}</span>}
    </span>
  )
}
