import type { ComponentProps } from 'react'
import { Button } from '~/components/ui/button'
import { cn } from '~/lib/utils'

/** 列表里的一行：左对齐、可换行，选中时高亮 */
export function ListButton({ active, className, ...props }: ComponentProps<typeof Button> & { active?: boolean }) {
  return (
    <Button
      variant={active ? 'secondary' : 'ghost'}
      aria-current={active || undefined}
      className={cn(
        'h-auto min-h-10 w-full justify-start gap-3 px-3 py-2 text-left text-base whitespace-normal',
        className
      )}
      {...props}
    />
  )
}
