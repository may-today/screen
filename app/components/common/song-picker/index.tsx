import { FavTab } from './fav-tab'
import { LibraryTab } from './library-tab'
import { SetlistTab } from './setlist-tab'
import { UploadTab } from './upload-tab'
import { WebSearchTab } from './web-search-tab'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '~/components/ui/tabs'
import { cn } from '~/lib/utils'

const tabs = [
  { value: 'setlist', label: '歌单', Content: SetlistTab },
  { value: 'library', label: '曲库', Content: LibraryTab },
  { value: 'web', label: '网络搜索', Content: WebSearchTab },
  { value: 'upload', label: '上传', Content: UploadTab },
  { value: 'fav', label: '收藏', Content: FavTab },
]

export function SongPicker({ className }: { className?: string }) {
  return (
    <Tabs defaultValue="library" className={cn('min-h-0 gap-0', className)}>
      {tabs.map(({ value, Content }) => (
        // keepMounted：切换标签时保留搜索结果、滚动位置和没发送的歌词
        <TabsContent key={value} value={value} keepMounted className="flex min-h-0 flex-col">
          <Content />
        </TabsContent>
      ))}
      <div className="p-2 pt-0">
        <TabsList className="w-full">
          {tabs.map(({ value, label }) => (
            <TabsTrigger key={value} value={value}>
              {label}
            </TabsTrigger>
          ))}
        </TabsList>
      </div>
    </Tabs>
  )
}
