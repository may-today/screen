import { useStore } from '@nanostores/react'
import { RiErrorWarningLine } from '@remixicon/react'
import { Spinner } from '~/components/ui/spinner'
import { $serverStatus } from '~/stores/connect'

const hints = {
  retrying: '连不上配对服务器，正在自动重试',
  'id-taken': '房间号仍被占用，正在重试',
  failed: '连不上配对服务器',
}

/** 配对服务器还没连上时的提示，连上后消失。connecting 是首次连接时的说明。 */
export function ServerHint({ connecting }: { connecting: string }) {
  const status = useStore($serverStatus)

  if (status === 'ready') return null
  if (status === 'connecting') {
    return (
      <p className="flex items-center gap-2 text-muted-foreground">
        <Spinner aria-hidden />
        {connecting}
      </p>
    )
  }
  return (
    <p role="alert" className="flex items-center gap-2 text-destructive">
      <RiErrorWarningLine className="size-4 shrink-0" />
      {hints[status]}
    </p>
  )
}
