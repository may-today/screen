import { useEffect } from 'react'
import { fetchAndUpdateData, loadStorageData } from '~/lib/data'
import { $dataset } from '~/stores/coreState'
import { loadPersistentFav } from '~/stores/favList'

/** 载入收藏和曲库：先用本地缓存，再在每个曲库首次使用时从网络更新。 */
export function useSongData() {
  useEffect(() => {
    const fetchedDatasets = new Set<string>()
    loadPersistentFav()
    return $dataset.subscribe(async (dataset) => {
      await loadStorageData(dataset)
      if (!fetchedDatasets.has(dataset) && (await fetchAndUpdateData(dataset))) {
        fetchedDatasets.add(dataset)
      }
    })
  }, [])
}
