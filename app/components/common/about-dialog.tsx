import { Brand } from '~/components/common/brand'
import { Button } from '~/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '~/components/ui/dialog'

export function AboutDialog() {
  return (
    <Dialog>
      <DialogTrigger render={<Button variant="ghost" size="sm" />}>
        <Brand />
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>MayScreen</DialogTitle>
          <DialogDescription>五迷创作的云端提词器</DialogDescription>
        </DialogHeader>
        <div className="flex flex-col items-start gap-1">
          <p>
            制作：
            <Button
              variant="link"
              className="h-auto p-0"
              render={<a href="https://ddiu.io" target="_blank" rel="noreferrer" />}
            >
              Diu
            </Button>
          </p>
          <p>
            源代码：
            <Button
              variant="link"
              className="h-auto p-0"
              render={<a href="https://github.com/may-today/screen" target="_blank" rel="noreferrer" />}
            >
              may-today/screen
            </Button>
          </p>
        </div>
        <DialogFooter>
          {/* 整页跳转，离开时一并清掉连接和播放状态 */}
          <Button variant="outline" render={<a href="/" />}>
            返回主菜单
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
