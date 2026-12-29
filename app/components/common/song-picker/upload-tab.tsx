import { useState } from 'react'
import { Button } from '~/components/ui/button'
import { Input } from '~/components/ui/input'
import { Textarea } from '~/components/ui/textarea'
import { toast } from '~/components/ui/toast'
import { parseRawLRCFile } from '~/lib/lyric'
import { addToSetlist, switchSong } from '~/lib/prompter'
import type { SongDetail } from '~/types'

export function UploadTab() {
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')

  const handleClear = () => {
    setTitle('')
    setContent('')
  }

  const parseSong = () => {
    const rawContent = content.trim()
    if (!rawContent) return null
    const [songTitle, songArtist] = (title || '♫').split('-', 2).map((str) => str.trim())
    const song: SongDetail = {
      title: songTitle,
      slug: `manual:${songTitle}`,
      index: '',
      meta: {
        artist: songArtist,
      },
      detail: parseRawLRCFile(rawContent),
    }
    return song
  }

  const handleAdd = () => {
    const song = parseSong()
    if (!song) return
    addToSetlist([song])
    toast.success(`已加入歌单：${song.title}`)
    handleClear()
  }

  const handleSend = () => {
    const song = parseSong()
    if (!song) return
    switchSong(song)
    handleClear()
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-2 p-3 pb-2">
      <Textarea
        aria-label="歌词内容"
        className="min-h-0 flex-1 resize-none"
        value={content}
        onChange={(e) => setContent(e.target.value)}
        placeholder="LRC 或纯文本，每句一行"
      />
      <Input
        aria-label="歌曲名"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="歌曲名 - 歌手"
        spellCheck={false}
      />
      <div className="flex gap-2">
        <Button variant="outline" size="lg" className="flex-1" disabled={!content.trim()} onClick={handleAdd}>
          加入歌单
        </Button>
        <Button size="lg" className="flex-1" disabled={!content.trim()} onClick={handleSend}>
          投放
        </Button>
      </div>
    </div>
  )
}
