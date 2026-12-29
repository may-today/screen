import { RiComputerLine, RiGithubLine, RiRemoteControlLine } from '@remixicon/react'
import { Link } from 'react-router'
import { Brand } from '~/components/common/brand'
import { Button } from '~/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '~/components/ui/dialog'
import { Separator } from '~/components/ui/separator'

const entries = [
  { to: '/screen', label: '屏幕', icon: RiComputerLine },
  { to: '/controller', label: '遥控器', icon: RiRemoteControlLine },
]

export default function Home() {
  return (
    <main className="grid min-h-svh grid-rows-[auto_1fr_auto] p-[clamp(1.25rem,3vw,2.5rem)]">
      <h1 className="text-[1.375rem]">
        <Brand />
      </h1>
      <div className="m-auto grid w-full max-w-160 grid-cols-2 gap-3.5 py-6">
        {entries.map(({ to, label, icon: Icon }) => (
          // reloadDocument：屏幕和遥控器各自是一次独立会话，离开时整页卸载，不残留连接和播放状态
          <Button
            key={to}
            variant="outline"
            className="aspect-square h-auto flex-col items-start justify-between rounded-3xl p-[clamp(1.125rem,3vw,1.875rem)] text-[clamp(1.0625rem,2.4vw,1.375rem)] hover:border-highlight"
            render={<Link to={to} reloadDocument />}
          >
            <Icon className="size-[clamp(1.75rem,4vw,2.5rem)]" />
            <span className="text-foreground">{label}</span>
          </Button>
        ))}
      </div>
      <footer className="flex h-11 items-center justify-center gap-1">
        <Button variant="ghost" render={<a href="https://v1.screen.mayday.blue/" />}>
          旧版
        </Button>
        <Separator orientation="vertical" className="my-3" />
        <MiniAppDialog />
        <Separator orientation="vertical" className="my-3" />
        <Button
          variant="ghost"
          size="icon-lg"
          aria-label="源代码"
          title="源代码"
          render={<a href="https://github.com/may-today/screen" target="_blank" rel="noreferrer" />}
        >
          <RiGithubLine />
        </Button>
      </footer>
    </main>
  )
}

function MiniAppDialog() {
  return (
    <Dialog>
      <DialogTrigger render={<Button variant="ghost" />}>小程序</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>小程序</DialogTitle>
          <DialogDescription>微信搜索「MayScreen」</DialogDescription>
        </DialogHeader>
        <img
          src="https://wx-static.ddiu.site/mayscreen/shareimg.png"
          alt="MayScreen 小程序"
          className="aspect-[5/4] w-full rounded-lg border"
        />
      </DialogContent>
    </Dialog>
  )
}
