import { useEffect } from 'react'
import { loadDataset } from '~/lib/data'
import { $dataset } from '~/stores/coreState'
import { loadPersistentFav } from '~/stores/favList'

/** 载入收藏和曲库，并在曲库切换时重新载入。 */
export function useSongData() {
  useEffect(() => {
    loadPersistentFav()
    return $dataset.subscribe((dataset) => {
      loadDataset(dataset)
    })
  }, [])
}
