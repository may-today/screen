import { $currentTime, $isTimerRunning } from '~/stores/coreState'

const createTimeServer = () => {
  let interval: ReturnType<typeof setInterval> | undefined

  const start = () => {
    if ($isTimerRunning.get()) return
    interval = setInterval(() => {
      $currentTime.set($currentTime.get() + 1)
    }, 1000)
    $isTimerRunning.set(true)
  }
  const pause = () => {
    if (!$isTimerRunning.get()) return
    clearInterval(interval)
    interval = undefined
    $isTimerRunning.set(false)
  }
  const clear = () => {
    pause()
    $currentTime.set(0)
  }
  const restoreState = (state: { currentTime: number; isTimerRunning: boolean }) => {
    $currentTime.set(state.currentTime)
    if (state.isTimerRunning) {
      start()
    } else {
      pause()
    }
  }

  return {
    $currentTime,
    $isTimerRunning,
    start,
    pause,
    clear,
    restoreState,
  }
}

export const $timeServer = createTimeServer()
