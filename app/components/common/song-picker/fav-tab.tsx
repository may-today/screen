import { useStore } from '@nanostores/react'
import { RiDeleteBinLine, RiDownloadLine, RiMoreLine, RiPlayListAddLine, RiSendPlaneLine, RiUploadLine } from '@remixicon/react'
import { type ChangeEvent, useRef } from 'react'
import { ListButton } from '~/components/common/list-button'
import { SetlistToggle } from '~/components/common/song-picker/setlist-toggle'
import { Button } from '~/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '~/components/ui/dropdown-menu'
import { toast } from '~/components/ui/toast'
import { triggerAction } from '~/lib/coreState'
import { addToSetlist } from '~/lib/prompter'
import { $currentSongData } from '~/stores/data'
import {
  $favIdList,
  $favMetaList,
  clearFav,
  exportFavList,
  generateFavListExportData,
  importFavList,
} from '~/stores/favList'
import { $setlist, isSameSong } from '~/stores/setlist'
import { $sidebarOpen } from '~/stores/ui'
import type { SongDetail } from '~/types'

export function FavTab() {
  const favMetaList = useStore($favMetaList)
  const favIdList = useStore($favIdList)
  const currentSongData = useStore($currentSongData)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleSelect = (detailStr: string) => {
    triggerAction({ type: 'set_single_track', payload: JSON.parse(detailStr) as SongDetail })
    $sidebarOpen.set(false)
  }

  const handleAddAll = () => {
    const { items } = $setlist.get()
    const songs = Object.values(favMetaList)
      .map((item) => JSON.parse(item.detailStr) as SongDetail)
      .filter((song) => !items.some((item) => isSameSong(item.song, song)))
    if (songs.length) addToSetlist(songs)
    toast(songs.length ? `已把 ${songs.length} 首加入歌单` : '收藏的歌都已在歌单里')
  }

  const handleImport = async (e: ChangeEvent<HTMLInputElement>) => {
    const input = e.target
    const file = input.files?.[0]
    if (!file) return
    const success = await importFavList(file)
    input.value = ''
    if (success) toast.success('导入成功！')
    else toast.error('导入失败', { description: '请检查文件格式是否正确。' })
  }

  const handleSync = () => {
    triggerAction({ type: 'set_fav_data', payload: generateFavListExportData() })
    toast('同步完成', { description: '已尝试同步收藏列表到远端设备' })
  }

  return (
    <>
      <div className="min-h-0 flex-1 overflow-y-auto p-2">
        {Object.entries(favMetaList).map(([slug, item], index) => {
          const song = JSON.parse(item.detailStr) as SongDetail
          return (
            <div key={slug} className="flex items-center">
              <ListButton
                active={slug === currentSongData?.slug}
                className="min-w-0 flex-1"
                onClick={() => handleSelect(item.detailStr)}
              >
                <span className="w-6 text-muted-foreground tabular-nums">{index + 1}</span>
                {item.title}
              </ListButton>
              <SetlistToggle song={song} onAdd={() => addToSetlist([song])} />
            </div>
          )
        })}
      </div>
      <div className="flex items-center justify-between p-2 pl-4">
        <span className="text-sm text-muted-foreground">收藏列表 · {favIdList.length}</span>
        <DropdownMenu>
          <DropdownMenuTrigger render={<Button variant="ghost" size="icon" aria-label="收藏列表操作" />}>
            <RiMoreLine />
          </DropdownMenuTrigger>
          <DropdownMenuContent side="top" align="end" className="w-auto">
            <DropdownMenuGroup>
              <DropdownMenuItem onSelect={handleAddAll}>
                <RiPlayListAddLine />
                全部加入歌单
              </DropdownMenuItem>
              <DropdownMenuItem onSelect={handleSync}>
                <RiSendPlaneLine />
                同步列表
              </DropdownMenuItem>
              <DropdownMenuItem onSelect={() => fileInputRef.current?.click()}>
                <RiUploadLine />
                导入
              </DropdownMenuItem>
              <DropdownMenuItem onSelect={exportFavList}>
                <RiDownloadLine />
                导出
              </DropdownMenuItem>
              <DropdownMenuItem variant="destructive" onSelect={clearFav}>
                <RiDeleteBinLine />
                清空
              </DropdownMenuItem>
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>
        <input ref={fileInputRef} type="file" accept=".json" hidden onChange={handleImport} />
      </div>
    </>
  )
}
