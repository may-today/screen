import { useStore } from '@nanostores/react'
import { RiImageAddLine, RiImageLine } from '@remixicon/react'
import { type ChangeEvent, useRef, useState } from 'react'
import { PressedButton } from '~/components/common/pressed-button'
import { Button } from '~/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '~/components/ui/dialog'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '~/components/ui/tabs'
import { Textarea } from '~/components/ui/textarea'
import { triggerAction } from '~/lib/coreState'
import { $extraView } from '~/stores/coreState'

const toBase64 = (file: File) =>
  new Promise<string>((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result as string)
    reader.onerror = reject
    reader.readAsDataURL(file)
  })

export function ExtraViewDialog({ className }: { className?: string }) {
  const extraView = useStore($extraView)
  const [open, setOpen] = useState(false)
  const [tab, setTab] = useState<string | null>('text')
  const [text, setText] = useState('')
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [imagePreview, setImagePreview] = useState('')
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleOpenChange = (nextOpen: boolean) => {
    if (nextOpen) {
      setTab(extraView?.type ?? 'text')
      setText(extraView?.type === 'text' ? extraView.data : '')
      setImagePreview(extraView?.type === 'image' ? extraView.data : '')
    }
    setOpen(nextOpen)
  }

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    setImageFile(file)
    setImagePreview(URL.createObjectURL(file))
  }

  const handleClear = () => {
    triggerAction({ type: 'set_extra', payload: null })
    setOpen(false)
  }

  const handleSend = async () => {
    const type = tab === 'image' ? 'image' : 'text'
    const data = type === 'text' ? text : imageFile && (await toBase64(imageFile).catch(() => null))
    triggerAction({ type: 'set_extra', payload: data ? { type, data } : null })
    setOpen(false)
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger render={<PressedButton pressed={!!extraView} className={className} />}>
        <RiImageLine data-icon="inline-start" />
        图片/文字
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>发送图片/文字</DialogTitle>
          <DialogDescription>发送后会盖住屏幕上的歌词</DialogDescription>
        </DialogHeader>
        <Tabs value={tab} onValueChange={setTab}>
          <TabsList>
            <TabsTrigger value="text">文字</TabsTrigger>
            <TabsTrigger value="image">图片</TabsTrigger>
          </TabsList>
          <TabsContent value="text">
            <Textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              aria-label="文字内容"
              placeholder="要发送的文字内容"
              className="min-h-24"
            />
          </TabsContent>
          <TabsContent value="image">
            <Button
              variant="outline"
              className="aspect-[4/3] h-auto w-full overflow-hidden p-0"
              onClick={() => fileInputRef.current?.click()}
            >
              {imagePreview ? (
                <img className="size-full object-contain" src={imagePreview} alt="待发送的图片" />
              ) : (
                <>
                  <RiImageAddLine data-icon="inline-start" />
                  从相册选择
                </>
              )}
            </Button>
            <input ref={fileInputRef} type="file" accept="image/*" hidden onChange={handleFileChange} />
          </TabsContent>
        </Tabs>
        <DialogFooter>
          <Button variant="outline" onClick={handleClear}>
            清空
          </Button>
          <Button onClick={handleSend}>发送</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
