import { RiImageAddLine } from '@remixicon/react'
import { type ChangeEvent, type ReactNode, useLayoutEffect, useRef, useState } from 'react'
import { PanelHeader } from '~/components/common/console'
import { Button } from '~/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '~/components/ui/tabs'
import { toast } from '~/components/ui/toast'
import { triggerAction } from '~/lib/coreState'
import { $openPanel } from '~/stores/ui'

const toBase64 = (file: File) =>
  new Promise<string>((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result as string)
    reader.onerror = reject
    reader.readAsDataURL(file)
  })

/** 临时投放文字或图片，盖住歌词；在歌词列表的当前行撤下 */
export function InsertPanel({ closeButton }: { closeButton?: ReactNode }) {
  const [tab, setTab] = useState<string | null>('text')
  const [text, setText] = useState('')
  const [image, setImage] = useState<{ file: File; preview: string } | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    if (image) URL.revokeObjectURL(image.preview)
    setImage({ file, preview: URL.createObjectURL(file) })
  }

  const handleSend = async () => {
    if (tab === 'text') {
      triggerAction({ type: 'set_extra', payload: { type: 'text', data: text } })
    } else {
      const data = await toBase64(image!.file).catch(() => null)
      if (!data) return void toast.error('读取图片失败')
      triggerAction({ type: 'set_extra', payload: { type: 'image', data } })
    }
    $openPanel.set(null)
  }

  return (
    <>
      {closeButton && (
        <PanelHeader>
          <h2 className="flex-1 text-base font-semibold">插播</h2>
          {closeButton}
        </PanelHeader>
      )}
      <div className="flex flex-col gap-3 overflow-y-auto p-5 pt-3">
        <Tabs value={tab} onValueChange={setTab} className="gap-3">
          <TabsList aria-label="插播类型" className="w-full">
            <TabsTrigger value="text">文字</TabsTrigger>
            <TabsTrigger value="image">图片</TabsTrigger>
          </TabsList>
          <TabsContent value="text">
            <TextCanvas value={text} onChange={setText} />
          </TabsContent>
          <TabsContent value="image">
            <Button
              variant="outline"
              aria-label="从相册选择"
              className="mx-auto flex aspect-video h-auto w-full overflow-hidden bg-black bg-none p-0 short:w-64"
              onClick={() => fileInputRef.current?.click()}
            >
              {image ? (
                <img className="size-full object-contain" src={image.preview} alt="待投放的图片" />
              ) : (
                <RiImageAddLine className="size-7" />
              )}
            </Button>
            <input ref={fileInputRef} type="file" accept="image/*" hidden onChange={handleFileChange} />
          </TabsContent>
        </Tabs>
        <Button size="lg" disabled={tab === 'text' ? !text.trim() : !image} onClick={handleSend}>
          投放
        </Button>
      </div>
    </>
  )
}

/** 按大屏的比例写字，字多了会像大屏上一样缩小 */
function TextCanvas({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  const ref = useRef<HTMLTextAreaElement>(null)

  useLayoutEffect(() => {
    const el = ref.current!
    const fit = () => {
      el.style.fontSize = ''
      if (!el.clientHeight || !value) return
      for (let size = Math.round(el.clientHeight * 0.24); size >= 16; size -= 2) {
        el.style.fontSize = `${size}px`
        if (el.scrollHeight <= el.clientHeight + 1) break
      }
    }
    fit()
    const observer = new ResizeObserver(fit)
    observer.observe(el)
    return () => observer.disconnect()
  }, [value])

  return (
    <textarea
      ref={ref}
      aria-label="文字内容"
      placeholder="输入文字"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="mx-auto block aspect-video w-full resize-none rounded-lg border bg-black px-2.5 py-1.5 text-center text-lg leading-tight font-bold short:w-64 outline-none placeholder:font-normal placeholder:text-muted-foreground focus:border-ring"
    />
  )
}
