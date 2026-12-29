import { useStore } from '@nanostores/react'
import { RiHeartAddLine, RiHeartFill } from '@remixicon/react'
import { Button } from '~/components/ui/button'
import { $currentSongData } from '~/stores/data'
import { $favIdList, addFav, removeFav } from '~/stores/favList'

export function FavButton({ className }: { className?: string }) {
  const favIdList = useStore($favIdList)
  const song = useStore($currentSongData)

  if (!song) return null

  const isFav = favIdList.includes(song.slug)

  return (
    <Button
      variant="ghost"
      size="icon"
      className={className}
      aria-label={isFav ? '取消收藏' : '收藏'}
      onClick={() => (isFav ? removeFav(song.slug) : addFav(song))}
    >
      {isFav ? <RiHeartFill /> : <RiHeartAddLine />}
    </Button>
  )
}
