import { atom, computed } from 'nanostores'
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
