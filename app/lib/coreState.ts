import { atom } from 'nanostores'
import {
  $dataset,
  $currentSongId,
  $blackScreen,
  $autoPlay,
  $extraView,
  $singleTrack,
  $currentLyricIndex,
} from '~/stores/coreState'
import { $currentTimelineData, $currentSongData } from '~/stores/data'
import { hasOpenChannel, sendAction, sendTo } from './connect'
import { $timeServer } from './timeServer'
import { singleTrackPlaceholderId } from './singleTrack'
import type { StateAction, ExtraView, StateSnapshot, SongDetail, FavListExportData } from '~/types'
import { applyDisplay } from '~/stores/display'
import { importFavListExportData } from '~/stores/favList'
import { $deviceRole, $setlistItemId, applySetlist, setSetlistItemId } from '~/stores/setlist'

const source = Math.random().toString(36).slice(2)
let stateTime = 0
let stateSource = ''
/** 当前状态的版本，每次操作都会变 */
export const $version = atom('0/')
// 屏幕本机的改动在其他设备确认之前只算“未确认”，重连时让位给遥控器；遥控器的改动始终有效
const isController = () => $deviceRole.get() === 'controller'
let confirmed = true
// 遥控器刚刷新，还没取回演出状态。这时误触产生的状态不能盖掉屏幕上正在唱的内容
let recovering = false
export const startRecovery = () => {
  recovering = true
}

const setVersion = (time: number, author: string) => {
  stateTime = time
  stateSource = author
  $version.set(time + '/' + author)
}
const isNewer = (time: number, author: string) => time > stateTime || (time === stateTime && author > stateSource)

const isSame = (snapshot: StateSnapshot) => snapshot.time === stateTime && (snapshot.source ?? '') === stateSource

let lastTime = 0
$timeServer.$currentTime.subscribe((time) => {
  let lastStart = -1
  for (const { index, startTime } of $currentTimelineData.get()) {
    // 计时可能一次跳过几秒（后台标签页、手机锁屏），取经过的最后一句
    if (startTime === time || (startTime > lastTime && startTime < time)) $currentLyricIndex.set(index)
    lastStart = Math.max(lastStart, startTime)
  }
  lastTime = time
  const song = $currentSongData.get()
  if (song && time >= (song.meta?.length || lastStart + 20)) {
    // 只停计时不归零，屏幕留在最后一句
    $timeServer.pause()
  }
})

/** 执行一条指令。返回 false 表示不认识这条指令，例如对方是更新的版本。 */
const handleAction = (action: StateAction) => {
  switch (action.type) {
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
      if (action.setlistItemId !== undefined) setSetlistItemId(action.setlistItemId)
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
    default:
      return false
  }
  return true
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
  const parent = $version.get()
  setVersion(Math.max(Date.now(), stateTime + 1), source)
  // 已经连上屏幕还操作，说明用户在用当前的状态演出
  if (hasOpenChannel()) recovering = false
  confirmed = isController() && !recovering
  handleAction(action)
  // The playback timers can tick between the click and its delivery.
  const update: StateAction =
    action.type === 'show_prev_next_line' ? { type: 'set_lyric_index', payload: $currentLyricIndex.get() } : action
  sendAction({ ...update, revision: { time: stateTime, source, parent } })
}

// 旧版页面不认识这两种消息，会当成普通指令去推进版本号；带上最旧的 revision 让它直接忽略
const ignoredByOldPages = { time: 0, source: '', parent: '' }

export const sendPing = (from: string, to: string) => {
  sendTo(to, { type: 'sync_ping', payload: { from, version: $version.get() }, revision: ignoredByOldPages })
}
const sendAck = (from: string, to: string) => {
  sendTo(to, { type: 'sync_ack', payload: { from, version: $version.get() }, revision: ignoredByOldPages })
}

/** 处理 from 发来的消息并回复执行到的版本，self 是本机 ID。返回 true 表示要转发给其他设备。 */
export const receiveAction = (action: StateAction, from: string, self: string) => {
  if (action.type === 'sync_ping' || action.type === 'sync_ack') {
    // 旧版页面会把别人的确认转发过来
    if (action.payload.from !== from) return false
    if (!recovering && action.payload.version === $version.get()) confirmed = true
    if (action.type === 'sync_ping') sendAck(self, from)
    return false
  }
  if (action.type === 'request_snapshot') {
    pushSnapShot(from)
    return false
  }
  const relay = applyAction(action, from)
  sendAck(self, from)
  return relay
}

const applyAction = (action: StateAction, from: string) => {
  if (isStandalone(action)) return handleAction(action)
  if (action.type === 'sync_state') {
    const previousTime = stateTime
    if (pullSnapShot(action.payload, !!action.handshake)) {
      if (isController() && stateTime < previousTime) {
        // 恢复时换回了更早的版本，要当成新版本发出去，否则已经连上的屏幕会拒绝
        setVersion(Math.max(Date.now(), previousTime + 1), source)
        sendAction({ type: 'sync_state', payload: takeSnapShot(), handshake: false })
        return false
      }
      // 不转发原消息：对方是否接受取决于它自己的状态
      sendAction({ type: 'sync_state', payload: takeSnapShot(), handshake: false }, from)
    } else if (!action.handshake && !isSame(action.payload)) {
      pushSnapShot(from)
    }
    return false
  }
  const revision = action.revision
  if (revision) {
    if (!isNewer(revision.time, revision.source)) return false
    // A relative command is only valid against the state its author saw.
    if (revision.parent !== $version.get()) {
      sendTo(from, { type: 'request_snapshot', payload: revision.source })
      return false
    }
  }
  if (!handleAction(action)) return false
  if (revision) setVersion(revision.time, revision.source)
  else setVersion(Math.max(Date.now(), stateTime + 1), '')
  confirmed = true
  return true
}

const takeSnapShot = (): StateSnapshot => ({
  time: stateTime,
  source: stateSource,
  unconfirmed: !confirmed,
  state: {
    dataset: $dataset.get(),
    currentSongId: $currentSongId.get(),
    currentTime: $timeServer.$currentTime.get(),
    elapsedMs: $timeServer.elapsedMs(),
    isTimerRunning: $timeServer.$isTimerRunning.get(),
    currentLyricIndex: $currentLyricIndex.get(),
    blackScreen: $blackScreen.get(),
    autoPlay: $autoPlay.get(),
    extraView: $extraView.get(),
    singleTrack: $singleTrack.get(),
    setlistItemId: $setlistItemId.get(),
  },
})

export const pushSnapShot = (to: string, handshake = false) => {
  sendTo(to, { type: 'sync_state', payload: takeSnapShot(), handshake })
}

/** 刚接通时以谁为准：有内容的优先，其次是确认过的，最后才比新旧 */
const winsHandshake = (snapshot: StateSnapshot) => {
  if (!stateTime || !snapshot.time) return snapshot.time > stateTime
  if (!!snapshot.unconfirmed === confirmed) return !snapshot.unconfirmed
  return isNewer(snapshot.time, snapshot.source ?? '')
}

/** 返回 true 表示换成了另一个版本的状态 */
const pullSnapShot = (snapshot: StateSnapshot, handshake: boolean) => {
  const author = snapshot.source ?? ''
  const same = isSame(snapshot)
  // 版本相同时屏幕仍跟遥控器对一次时，自动播放中重连不会错位
  const accept = same
    ? !isController() && stateTime > 0
    : handshake
      ? winsHandshake(snapshot)
      : isNewer(snapshot.time, author)
  if (!accept) return false
  const { state } = snapshot
  $dataset.set(state.dataset)
  $singleTrack.set(state.singleTrack)
  $currentSongId.set(state.currentSongId)
  $blackScreen.set(state.blackScreen)
  $timeServer.restoreState(state)
  $currentLyricIndex.set(state.currentLyricIndex)
  $autoPlay.set(state.autoPlay)
  $extraView.set(state.extraView)
  if (state.setlistItemId !== undefined) setSetlistItemId(state.setlistItemId)
  setVersion(snapshot.time, author)
  if (!snapshot.unconfirmed) recovering = false
  confirmed = !recovering
  return !same
}

const setDataset = (dataset: string) => {
  $dataset.set(dataset)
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
  const anchor = timeline
    .slice(0, index + 1)
    .filter((line) => line.startTime >= 0)
    .at(-1)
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
  const targetLyricIndex =
    type === 'prev' ? Math.max(currentLyricIndex - 1, -1) : Math.min(currentLyricIndex + 1, timeline.length - 1)
  setLyricIndex(targetLyricIndex)
}
