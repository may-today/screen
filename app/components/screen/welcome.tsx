import { RiCornerLeftDownLine, RiCornerRightDownLine } from '@remixicon/react'

/** 刚打开屏幕页时的画面，箭头落在左下角和右下角的按钮上 */
export function Welcome() {
  return (
    <div className="pointer-events-none absolute inset-0 text-sm text-muted-foreground">
      <p className="absolute bottom-17 left-6 flex items-start gap-1.5">
        <RiCornerLeftDownLine className="mt-1.5 size-5" />
        用手机控制
      </p>
      <p className="absolute right-6 bottom-17 flex items-start gap-1.5">
        在这里控制
        <RiCornerRightDownLine className="mt-1.5 size-5" />
      </p>
    </div>
  )
}
