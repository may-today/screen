import { $dataset } from '~/stores/coreState'
import { $allDataDict, $dataDownloadStatus, $metaGroupList } from '~/stores/data'
import type { SongMeta, SongDetail, SearchItem } from '~/types'
import { datasetConfig } from '~/lib/dataset'

const saveAndParseDetailList = (list: SongDetail[]) => {
  const dict = generateDataDict(list)
  $allDataDict.set(dict)
  const group = generateMetaGroupList(list)
  $metaGroupList.set(group)
}

const generateDataDict = (list: SongDetail[]) => {
  const dict: Record<string, SongDetail> = {}
  list.forEach(song => {
    dict[song.slug] = song
  })
  return dict
}

const generateMetaGroupList = (list: SongDetail[]) => {
  const indexGroup: Record<string, SongMeta[]> = {}
  list.forEach((song) => {
    if (!indexGroup[song.index]) {
      indexGroup[song.index] = []
    }
    const meta = {
      title: song.title,
      slug: song.slug,
      meta: song.meta,
    } as SongMeta
    indexGroup[song.index].push(meta)
  })
  const groupList = Object.keys(indexGroup).map(index => ({
    index,
    list: indexGroup[index],
  }))
  return groupList
}

const downloaded = new Map<string, SongDetail[]>()
const downloading = new Set<string>()

const readStorage = (dataset: string): SongDetail[] => {
  try {
    return JSON.parse(localStorage.getItem(`data_${dataset}`) || '[]')
  } catch {
    return []
  }
}

/**
 * 切换到一个曲库：先用本地缓存，每个曲库首次使用时再从网络更新。
 * 返回时用户可能已经换了曲库，所以只有仍被选中的曲库才能更新界面。
 */
export const loadDataset = async (dataset: string) => {
  const isCurrent = () => $dataset.get() === dataset
  const ready = downloaded.get(dataset)
  saveAndParseDetailList(ready ?? readStorage(dataset))
  if (ready) {
    $dataDownloadStatus.set('ready')
    return
  }
  $dataDownloadStatus.set('downloading')
  if (downloading.has(dataset)) return
  downloading.add(dataset)
  const list: SongDetail[] | null = await fetch(datasetConfig[dataset]?.downUrl, { signal: AbortSignal.timeout(30000) })
    .then((res) => (res.ok ? res.json() : null))
    .catch(() => null)
  downloading.delete(dataset)
  if (list) {
    downloaded.set(dataset, list)
    try {
      localStorage.setItem(`data_${dataset}`, JSON.stringify(list))
    } catch (err) {
      console.warn('曲库缓存写入失败', err)
    }
  }
  if (!isCurrent()) return
  if (list) saveAndParseDetailList(list)
  $dataDownloadStatus.set(list ? 'done' : 'error')
}

export const searchByString = (str: string, list: SongDetail[]) => {
  const searchValue = str.replace(/\s*/g,'').toLowerCase()
  const filteredList = list.map(item => {
    const pureLyricArr = item.detail.map(line => line.text)
    const lyricLinesText = pureLyricArr.join('|').replace(/\s*/g,'').toLowerCase()
    if (!item.title.toLowerCase().includes(searchValue) && !lyricLinesText.includes(searchValue)) {
      return null
    }
    const matchType = item.title.toLowerCase().includes(searchValue) ? 'title' : 'lyric'
    const matchLinesBefore = pureLyricArr.filter(line => line.replace(/\s*/g,'').toLowerCase().includes(searchValue))
    const matchLines = Array.from(new Set(matchLinesBefore)).join('/')
    const highlightLines = item.detail.filter(line => line.isHighlight).map(line => line.text).join('/')
    return {
      slug: item.slug,
      data: item,
      matchType,
      matchLines,
      highlightLines,
    } as SearchItem
  }).filter((item) => item !== null) as SearchItem[]
  filteredList.sort((a, b) => {
    if (a.matchType === 'title' && b.matchType === 'lyric') {
      return -1
    }
    if (a.matchType === 'lyric' && b.matchType === 'title') {
      return 1
    }
    return 0
  })
  return filteredList
}