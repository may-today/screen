import { RiComputerLine, RiRemoteControlLine, RiWechatLine } from '@remixicon/react'
import { Link } from 'react-router'
import { Brand } from '~/components/common/brand'
import { Button } from '~/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '~/components/ui/card'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '~/components/ui/dialog'

export default function Home() {
  return (
    <main className="mx-auto flex min-h-svh w-full max-w-md flex-col justify-center p-6">
      <Card>
        <CardHeader>
          <CardTitle>
            <h1>
              <Brand />
            </h1>
          </CardTitle>
          <CardDescription>五迷创作的云端提词器</CardDescription>
        </CardHeader>
        <CardContent className="grid grid-cols-2 gap-3">
          {/* reloadDocument：屏幕和遥控器各自是一次独立会话，离开时整页卸载，不残留连接和播放状态 */}
          <Button
            variant="outline"
            className="h-28 flex-col gap-2"
            render={<Link to="/screen" reloadDocument />}
          >
            <RiComputerLine className="size-7" />
            屏幕
          </Button>
          <Button
            variant="outline"
            className="h-28 flex-col gap-2"
            render={<Link to="/controller" reloadDocument />}
          >
            <RiRemoteControlLine className="size-7" />
            遥控器
          </Button>
          <MiniAppDialog />
        </CardContent>
      </Card>
    </main>
  )
}

function MiniAppDialog() {
  return (
    <Dialog>
      <DialogTrigger render={<Button variant="ghost" className="col-span-2 h-11" />}>
        <RiWechatLine data-icon="inline-start" />
        小程序版
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>MayScreen 小程序版</DialogTitle>
          <DialogDescription>在微信中搜索「MayScreen」即可使用小程序。</DialogDescription>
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
