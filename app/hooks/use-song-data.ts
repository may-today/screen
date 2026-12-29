import { useEffect } from 'react'
import { loadDataset } from '~/lib/data'
import { $dataset } from '~/stores/coreState'

/** 载入曲库，并在曲库切换时重新载入。 */
export function useSongData() {
  useEffect(() => {
    return $dataset.subscribe((dataset) => {
      loadDataset(dataset)
    })
  }, [])
}
