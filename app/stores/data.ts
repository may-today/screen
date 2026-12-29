import { atom, computed } from 'nanostores'
import { $statusText } from './ui'
import { $currentLyricIndex, $currentSongId, $singleTrack } from './coreState'
import { parseLyricTimeline } from '~/lib/lyric'
import { singleTrackPlaceholderId } from '~/lib/singleTrack'
import type { GroupListItem, SongDetail, DataDownloadStatus } from '~/types'

export const $allDataDict = atom<Record<string, SongDetail>>({})
export const $metaGroupList = atom<GroupListItem[]>([])
export const $dataDownloadStatus = atom<DataDownloadStatus>('ready')

export const $currentSongData = computed([$currentSongId, $allDataDict, $singleTrack], (songId, dict, singleTrack) => {
  if (songId === singleTrackPlaceholderId) {
    return singleTrack
  }
  if (!songId) {
    return null
  }
  console.log('dict', dict[songId])
  return dict[songId] || null
})

export const $currentTimelineData = computed([$currentSongData], (songData) => {
  return parseLyricTimeline(songData?.detail)
})

export const $currentLyricLine = computed([$currentTimelineData, $currentLyricIndex], (timeline, index) => timeline[index] ?? null)

export const $nextLyricLine = computed([$currentTimelineData, $currentLyricIndex], (timeline, index) => timeline[index + 1] ?? null)

/** 只有带时间轴的歌词才能自动播放 */
export const $supportsAutoPlay = computed([$currentSongData], (songData) => {
  return !!songData?.detail.some((line) => line.time >= 0)
})

export const setDataDownloadStatus = (status: DataDownloadStatus) => {
  $dataDownloadStatus.set(status)
  const statusText = getStatusTextByStatus(status)
  $statusText.set(statusText)
}

const getStatusTextByStatus = (status: DataDownloadStatus) => {
  return {
    ready: '',
    downloading: '正在下载歌词数据',
    done: '歌词数据下载完成',
    error: '歌词数据下载失败',
  }[status]
}
