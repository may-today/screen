import { $dataset, $currentSongId, $blackScreen, $autoPlay, $extraView, $singleTrack, $currentLyricIndex } from '~/stores/coreState'
import { $currentTimelineData, $currentSongData } from '~/stores/data'
import { sendAction } from './connect'
import { $timeServer } from './timeServer'
import { singleTrackPlaceholderId } from './singleTrack'
import type { StateAction, ExtraView, StateSnapshot, SongDetail, FavListExportData } from '~/types'
import { applyDisplay } from '~/stores/display'
import { importFavListExportData } from '~/stores/favList'
import { $setlistItemId, applySetlist, setSetlistItemId } from '~/stores/setlist'

const source = Math.random().toString(36).slice(2)
let stateTime = 0
let stateSource = ''
const version = () => stateTime + '/' + stateSource
const isNewer = (time: number, author: string) =>
  time > stateTime || (time === stateTime && author > stateSource)

const currentLyricTimeIndexMap = () => {
  const timelineData = $currentTimelineData.get()
  const map = new Map<number, number>()
  if (!timelineData) {
    return map
  }
  timelineData.forEach((line, index) => {
    map.set(line.startTime, index)
  })
  return map
}

$timeServer.$currentTime.subscribe((time) => {
  const timelineIndexMap = currentLyricTimeIndexMap()
  if (timelineIndexMap.has(time)) {
    $currentLyricIndex.set(timelineIndexMap.get(time)!)
  }
  const keys = Array.from(timelineIndexMap.keys()).sort((a, b) => a - b)
  const allSongLength = $currentSongData.get()?.meta?.length || Number(keys.pop()) + 20
  if (time >= allSongLength!) {
    $timeServer.clear()
  }
})

const handleAction = (action: StateAction) => {
  console.log('handleAction', action.type, action.payload)
  switch (action.type) {
    case 'sync_state':
      pullSnapShot(action.payload)
      break
    case 'set_dataset':
      setDataset(action.payload)
      break
    case 'set_id':
      setSongId(action.payload)
      break
    case 'set_lyric_index':
      setLyricIndex(action.payload)
      break
    case 'set_start_pause':
      setStartPause(action.payload)
      break
    case 'show_prev_next_line':
      showPrevNextLineLyric(action.payload)
      break
    case 'set_screen_off':
      setScreenOff(action.payload)
      break
    case 'set_auto_play':
      setAutoPlay(action.payload)
      break
    case 'set_extra':
      setExtraView(action.payload)
      break
    case 'set_single_track':
      setSingleTrack(action.payload)
      if (action.setlistItemId) setSetlistItemId(action.setlistItemId)
      break
    case 'set_fav_data':
      setFavData(action.payload)
      break
    case 'set_setlist':
      applySetlist(action.payload)
      break
    case 'set_display':
      applyDisplay(action.payload.changes, action.payload.live)
      break
  }
}

/** 不属于播放状态的数据，各自判断新旧，不参与播放状态的版本链 */
const isStandalone = (action: StateAction) =>
  action.type === 'set_fav_data' || action.type === 'set_setlist' || action.type === 'set_display'

export const triggerAction = (action: StateAction) => {
  if (isStandalone(action)) {
    sendAction(action)
    handleAction(action)
    return
  }
  const parent = version()
  stateTime = Math.max(Date.now(), stateTime + 1)
  stateSource = source
  handleAction(action)
  // The playback timers can tick between the click and its delivery.
  const update: StateAction = action.type === 'show_prev_next_line'
    ? { type: 'set_lyric_index', payload: $currentLyricIndex.get() }
    : action
  sendAction({ ...update, revision: { time: stateTime, source, parent } })
}

export const receiveAction = (action: StateAction) => {
  if (action.type === 'request_snapshot') {
    if (action.payload === source) pushSnapShot()
    return
  }
  if (action.type === 'sync_state' || isStandalone(action)) {
    handleAction(action)
    return
  }
  const revision = action.revision
  if (revision) {
    if (!isNewer(revision.time, revision.source)) return
    // A relative command is only valid against the state its author saw.
    if (revision.parent !== version()) {
      sendAction({ type: 'request_snapshot', payload: revision.source })
      return
    }
    stateTime = revision.time
    stateSource = revision.source
  } else {
    stateTime = Math.max(Date.now(), stateTime + 1)
    stateSource = ''
  }
  handleAction(action)
}

export const pushSnapShot = () => {
  const currentSnapshot: StateSnapshot = {
    time: stateTime,
    source: stateSource,
    state: {
      dataset: $dataset.get(),
      currentSongId: $currentSongId.get(),
      currentTime: $timeServer.$currentTime.get(),
      currentLyricIndex: $currentLyricIndex.get(),
      isTimerRunning: $timeServer.$isTimerRunning.get(),
      blackScreen: $blackScreen.get(),
      autoPlay: $autoPlay.get(),
      extraView: $extraView.get(),
      singleTrack: $singleTrack.get(),
      setlistItemId: $setlistItemId.get(),
    }
  }
  sendAction({
    type: 'sync_state',
    payload: currentSnapshot,
  })
}

const pullSnapShot = (snapshot: StateSnapshot) => {
  if (!isNewer(snapshot.time, snapshot.source ?? '')) return
  const state = snapshot.state
  $dataset.set(state.dataset)
  $singleTrack.set(state.singleTrack)
  $currentSongId.set(state.currentSongId)
  $blackScreen.set(state.blackScreen)
  $timeServer.restoreState({
    currentTime: state.currentTime,
    isTimerRunning: state.isTimerRunning,
  })
  $currentLyricIndex.set(state.currentLyricIndex)
  $autoPlay.set(state.autoPlay)
  $extraView.set(state.extraView)
  if (state.setlistItemId !== undefined) setSetlistItemId(state.setlistItemId)
  stateTime = snapshot.time
  stateSource = snapshot.source ?? ''
}

const setDataset = (dataset: string) => {
  if (dataset === $dataset.get()) {
    return
  }
  $dataset.set(dataset)
  setSongId(null)
}

const setSongId = (id: string | null) => {
  $timeServer.clear()
  $currentLyricIndex.set(-1)
  $autoPlay.set(false)
  $currentSongId.set(id)
  if (id !== singleTrackPlaceholderId) {
    setSingleTrack(null)
  }
}

/** 手动翻句只改位置：计时对准这一句，正在自动播放就从这里继续，已暂停就保持暂停 */
const setLyricIndex = (index: number) => {
  if (!$currentSongId.get()) {
    return
  }
  if (index < 0) {
    $timeServer.clear()
    $currentLyricIndex.set(index)
    return
  }
  const wasRunning = $timeServer.$isTimerRunning.get()
  $timeServer.pause()
  const timeline = $currentTimelineData.get()
  // 没有时间的句子对准它前面最近一句有时间的
  const anchor = timeline.slice(0, index + 1).filter((line) => line.startTime >= 0).at(-1)
  if (anchor) $timeServer.$currentTime.set(anchor.startTime)
  // 必须在对时之后：同一秒有多句时，对时会把当前句带到最后一句
  $currentLyricIndex.set(index)
  if (wasRunning) $timeServer.start()
}

const setStartPause = (status: 'start' | 'pause') => {
  if (!$currentSongId.get()) {
    return
  }
  if (status === 'start') {
    $timeServer.start()
  } else if (status === 'pause') {
    $timeServer.pause()
  }
}

const setScreenOff = (status: boolean) => {
  $blackScreen.set(status)
  if (status) {
    $extraView.set(null)
  }
}

const setAutoPlay = (status: boolean) => {
  $autoPlay.set(status)
  if (!$currentSongId.get()) {
    return
  }
  if (status) {
    $timeServer.start()
  } else {
    $timeServer.pause()
  }
}

const setExtraView = (view: ExtraView) => {
  $extraView.set(view)
  if (!!view) {
    $blackScreen.set(false)
  }
}

const setSingleTrack = (track: SongDetail | null) => {
  $singleTrack.set(track)
  if (track) {
    setSongId(singleTrackPlaceholderId)
  }
}

const setFavData = (data: FavListExportData) => {
  importFavListExportData(data)
}

const showPrevNextLineLyric = (type: 'prev' | 'next') => {
  const timeline = $currentTimelineData.get()
  const currentLyricIndex = $currentLyricIndex.get()
  let targetLyricIndex = type === 'prev' ? currentLyricIndex - 1 : currentLyricIndex + 1
  if (targetLyricIndex < -1 || targetLyricIndex >= timeline.length) {
    targetLyricIndex = -1
  }
  setLyricIndex(targetLyricIndex)
}
