export interface SongMeta {
  title: string
  slug: string
  index: string
  meta: {
    artist?: string
    year?: number
    album?: string
    lyricist?: string
    composer?: string
    banlam?: boolean
    length?: number
    showTitle?: string
  }
}

export interface GroupListItem {
  index: string
  list: SongMeta[]
}

export type SongDetail = SongMeta & {
  detail: LyricLine[]
}

export interface LyricLine {
  time: number
  text: string
  isHighlight: boolean
  toneText?: string
  toneText2?: string
}

export interface SearchItem {
  slug: string
  data: SongDetail
  matchType: 'title' | 'lyric'
  matchLines: string
  highlightLines: string
}

export interface TimelineData {
  index: number
  startTime: number
  data: LyricLine
  duration: number
}

export type ConnectStatus = 'not-ready' | 'ready' | 'connecting' | 'connected' | 'error'
export type ServerStatus = 'connecting' | 'ready' | 'retrying' | 'id-taken' | 'failed'

/** 遥控器眼中一块屏幕的状态。只有屏幕确认执行了最新状态，才算 synced。 */
export type RoomPhase =
  | 'waiting' // 配对服务器还没连上，连上后自动拨号
  | 'connecting'
  | 'retrying' // 首次配对没成功，正在自动重试
  | 'syncing' // 通道已打开，屏幕还没确认最新状态
  | 'synced'
  | 'unresponsive' // 通道还在，但屏幕没有确认
  | 'outdated' // 屏幕开着旧版页面，能执行指令但不会确认
  | 'lost' // 连上过，断开后正在重连
  | 'not-found' // 首次配对失败：服务器说没有这块屏幕
  | 'unreachable' // 首次配对失败：找到了屏幕，但建立不了直连

export type DataDownloadStatus = 'ready' | 'downloading' | 'done' | 'error'

export type ExtraView = {
  type: 'image' | 'text'
  data: string
} | null

export interface SetlistItem {
  id: string
  song: SongDetail
}

/** 演出歌单。id 标识同一份歌单，编辑后不变，用来判断两台设备上的歌单能否按时间合并 */
export interface Setlist {
  id: string
  updatedAt: number
  items: SetlistItem[]
}

export type DeviceRole = 'screen' | 'controller'

export interface DisplaySettings {
  /** 字号倍数 */
  fontScale: number
  lineHeight: number
  /** 四周留白，单位 vmin */
  safeMargin: number
  showNextLine: boolean
}

/** 逐项带时间，遥控器改一项时不会冲掉某块屏幕单独调过的其他项 */
export type DisplayChanges = {
  [K in keyof DisplaySettings]?: { value: DisplaySettings[K]; updatedAt: number }
}

export interface FavListExportData {
  favDict: Record<string, string>
  favIdList: string[]
  exportTime: string
}

export interface StateActionBase {
  messageId?: string
  revision?: { time: number; source: string; parent: string }
  type: string
}
export interface StateActionSyncState extends StateActionBase {
  type: 'sync_state'
  payload: StateSnapshot
  /** 通道刚打开时双方互发的快照，用来决定以谁为准 */
  handshake?: boolean
}
/** 遥控器定时询问屏幕执行到哪个版本，屏幕回 sync_ack；执行完任何状态消息也会回。 */
export interface StateActionSyncPing extends StateActionBase {
  type: 'sync_ping'
  payload: { from: string; version: string }
}
export interface StateActionSyncAck extends StateActionBase {
  type: 'sync_ack'
  payload: { from: string; version: string }
}
export interface StateActionSetDataset extends StateActionBase {
  type: 'set_dataset'
  payload: string
}
export interface StateActionSetId extends StateActionBase {
  type: 'set_id'
  payload: string | null
}
export interface StateActionSetLyricLine extends StateActionBase {
  type: 'set_lyric_index'
  payload: number
}
export interface StateActionSetStartPause extends StateActionBase {
  type: 'set_start_pause'
  payload: 'start' | 'pause'
}
export interface StateActionShowPrevNextLine extends StateActionBase {
  type: 'show_prev_next_line'
  payload: 'prev' | 'next'
}
export interface StateActionSetScreenOff extends StateActionBase {
  type: 'set_screen_off'
  payload: boolean
}
export interface StateActionSetAutoPlay extends StateActionBase {
  type: 'set_auto_play'
  payload: boolean
}
export interface StateActionSetExtraView extends StateActionBase {
  type: 'set_extra'
  payload: ExtraView
}
export interface StateActionSetSingleLyric extends StateActionBase {
  type: 'set_single_track'
  payload: SongDetail | null
  /** 从歌单里选的歌带上条目 id，各设备据此知道唱到第几首；null 表示歌单还没开始 */
  setlistItemId?: string | null
}
export interface StateActionSetFavData extends StateActionBase {
  type: 'set_fav_data'
  payload: FavListExportData
}
export interface StateActionSetSetlist extends StateActionBase {
  type: 'set_setlist'
  payload: Setlist & { from: DeviceRole }
}
export interface StateActionSetDisplay extends StateActionBase {
  type: 'set_display'
  /** live：正在调整，直接生效；否则是连接时补发，只覆盖更旧的项 */
  payload: { changes: DisplayChanges; live: boolean }
}
export type StateAction = (StateActionBase & { type: 'request_snapshot'; payload: string })
  | StateActionSyncState
  | StateActionSyncPing
  | StateActionSyncAck
  | StateActionSetDataset
  | StateActionSetId
  | StateActionSetLyricLine
  | StateActionSetStartPause
  | StateActionShowPrevNextLine
  | StateActionSetScreenOff
  | StateActionSetAutoPlay
  | StateActionSetExtraView
  | StateActionSetSingleLyric
  | StateActionSetFavData
  | StateActionSetSetlist
  | StateActionSetDisplay

export interface StateSnapshot {
  source?: string
  time: number
  /** 屏幕断线时在本机做的改动，还没有任何设备确认过 */
  unconfirmed?: boolean
  /** 以后新增的共享字段要声明为可选，兼容仍在使用旧页面的设备 */
  state: {
    dataset: string
    currentSongId: string | null
    blackScreen: boolean
    autoPlay: boolean
    extraView: ExtraView
    singleTrack: SongDetail | null
    currentTime: number
    elapsedMs?: number
    isTimerRunning: boolean
    currentLyricIndex: number
    setlistItemId?: string | null
  }
}
