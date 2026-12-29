import type { ComponentProps, ReactNode } from 'react'
import { Button } from '~/components/ui/button'
import { cn } from '~/lib/utils'

/** 歌曲列表的一行：点整行切歌，action 是行尾的按钮 */
export function SongRow({
  active,
  action,
  className,
  ...props
}: ComponentProps<typeof Button> & { active?: boolean; action?: ReactNode }) {
  return (
    <div
      className={cn(
        'flex items-center border-b border-hairline pr-2',
        active && 'bg-secondary shadow-[inset_2px_0_var(--highlight)]'
      )}
    >
      <Button
        variant="ghost"
        aria-current={active || undefined}
        className={cn(
          'h-auto min-h-11.5 min-w-0 flex-1 justify-start gap-3 rounded-none py-2 pr-2 pl-5 text-left text-base font-normal whitespace-normal text-foreground hover:bg-transparent',
          active && 'text-highlight hover:text-highlight',
          className
        )}
        {...props}
      />
      {action}
    </div>
  )
}
