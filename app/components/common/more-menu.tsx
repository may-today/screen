import { RiGithubLine, RiHome5Line, RiInformationLine, RiMore2Line, RiServerLine } from '@remixicon/react'
import { Button } from '~/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '~/components/ui/dropdown-menu'
import { promptCustomPeerHost } from '~/lib/connect'

export function MoreMenu() {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button variant="ghost" size="icon-lg" aria-label="更多" />}>
        <RiMore2Line />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-auto">
        <DropdownMenuGroup>
          {/* 整页跳转，离开时一并清掉连接和播放状态 */}
          <DropdownMenuItem render={<a href="/" />}>
            <RiHome5Line />
            主菜单
          </DropdownMenuItem>
          <DropdownMenuItem onSelect={promptCustomPeerHost}>
            <RiServerLine />
            更换 Peer 服务器
          </DropdownMenuItem>
          <DropdownMenuItem render={<a href="https://github.com/may-today/screen" target="_blank" rel="noreferrer" />}>
            <RiGithubLine />
            源代码
          </DropdownMenuItem>
          <DropdownMenuItem render={<a href="https://ddiu.io" target="_blank" rel="noreferrer" />}>
            <RiInformationLine />
            制作：Diu
          </DropdownMenuItem>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
