import { RiServerLine } from '@remixicon/react'
import { Button } from '~/components/ui/button'
import { getCustomPeerHost, promptCustomPeerHost } from '~/lib/connect'

/** 配对页上的 Peer 服务器入口，用了自定义服务器时显示地址 */
export function PeerServerButton() {
  const customPeerHost = getCustomPeerHost()

  return (
    <Button
      variant="ghost"
      size={customPeerHost ? 'default' : 'icon-lg'}
      aria-label={customPeerHost ? `更换 Peer 服务器，当前 ${customPeerHost}` : '更换 Peer 服务器'}
      title="更换 Peer 服务器"
      onClick={promptCustomPeerHost}
    >
      <RiServerLine data-icon={customPeerHost ? 'inline-start' : undefined} className="size-5" />
      {customPeerHost}
    </Button>
  )
}
