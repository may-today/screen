import { useStore } from '@nanostores/react'
import { RiCloseLine } from '@remixicon/react'
import type { ReactNode } from 'react'
import { Deck } from '~/components/common/deck'
import { DisplayPanel } from '~/components/common/display-panel'
import { InsertPanel } from '~/components/common/insert-panel'
import { LyricList } from '~/components/common/lyric-list'
import { SongPicker } from '~/components/common/song-picker'
import { Button } from '~/components/ui/button'
import { Sheet, SheetClose, SheetContent, SheetTitle } from '~/components/ui/sheet'
import { useConsoleLayout } from '~/hooks/use-console-layout'
import { cn } from '~/lib/utils'
import { $openPanel, type PanelName } from '~/stores/ui'

/** 遥控界面。遥控器占满页面；屏幕端放在侧边面板里（narrow），始终不分三栏 */
export function Console({ header, notice, narrow }: { header: ReactNode; notice?: ReactNode; narrow?: boolean }) {
  const viewportLayout = useConsoleLayout()
  const layout = narrow && viewportLayout === 'wide' ? 'phone' : viewportLayout

  return (
    <div data-layout={layout} className="relative flex size-full flex-col overflow-hidden bg-background">
      <header className="flex min-h-12.5 shrink-0 items-center gap-2 border-b bg-card py-1 pr-1.5 pl-3">
        {header}
      </header>
      {notice}
      {layout === 'wide' ? (
        <div className="flex min-h-0 flex-1">
          <aside aria-label="歌曲" className="flex w-[clamp(18.75rem,27%,23.75rem)] shrink-0 flex-col border-r bg-card">
            <SongPicker />
          </aside>
          <Stage />
          <aside
            aria-label="插播和显示"
            className="w-[clamp(17.5rem,25%,21.25rem)] shrink-0 overflow-y-auto border-l bg-card"
          >
            <InsertPanel />
            <DisplayPanel />
          </aside>
        </div>
      ) : (
        <>
          <Stage />
          <PanelSheet name="songs" title="歌曲" className="data-[side=bottom]:h-[calc(100%-1.25rem)]">
            <SongPicker closeButton={<PanelClose />} />
          </PanelSheet>
          <PanelSheet name="insert" title="插播">
            <InsertPanel closeButton={<PanelClose />} />
          </PanelSheet>
          <PanelSheet name="display" title="显示">
            <DisplayPanel closeButton={<PanelClose />} />
          </PanelSheet>
        </>
      )}
    </div>
  )
}

function Stage() {
  return (
    <div className="flex min-h-0 min-w-0 flex-1 flex-col short:flex-row">
      <LyricList />
      <Deck />
    </div>
  )
}

function PanelSheet({
  name,
  title,
  className,
  children,
}: {
  name: PanelName
  title: string
  className?: string
  children: ReactNode
}) {
  const open = useStore($openPanel) === name

  return (
    <Sheet modal="trap-focus" open={open} onOpenChange={(nextOpen) => $openPanel.set(nextOpen ? name : null)}>
      <SheetContent
        inline
        side="bottom"
        keepMounted
        showCloseButton={false}
        className={cn('max-h-[calc(100%-1.25rem)] overflow-hidden', className)}
      >
        <SheetTitle className="sr-only">{title}</SheetTitle>
        {children}
      </SheetContent>
    </Sheet>
  )
}

export function PanelClose() {
  return (
    <SheetClose render={<Button variant="ghost" size="icon-lg" aria-label="关闭" />}>
      <RiCloseLine />
    </SheetClose>
  )
}

export function PanelHeader({ children }: { children: ReactNode }) {
  return <div className="flex min-h-14.5 shrink-0 items-center border-b pr-1.5 pl-5">{children}</div>
}
