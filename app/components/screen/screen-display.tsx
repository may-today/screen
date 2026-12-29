import { useStore } from '@nanostores/react'
import { Projection } from '~/components/screen/projection'
import { $blackScreen, $currentSongId, $extraView } from '~/stores/coreState'
import { $currentLyricLine, $currentSongData, $nextLyricLine } from '~/stores/data'

export function ScreenDisplay() {
  const songId = useStore($currentSongId)
  const line = useStore($currentLyricLine)

  return (
    <Projection
      song={useStore($currentSongData)}
      line={line && { key: `${songId}-${line.index}`, text: line.data.text }}
      nextText={useStore($nextLyricLine)?.data.text}
      extraView={useStore($extraView)}
      blackScreen={useStore($blackScreen)}
    />
  )
}
