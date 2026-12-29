import { $currentTime, $isTimerRunning } from '~/stores/coreState'

const createTimeServer = () => {
  let timer: ReturnType<typeof setTimeout> | undefined
  // 以时钟为准而不是累加：手机锁屏或标签页在后台时计时器会停，醒来后要能跟上其他设备
  let startedAt = 0

  const elapsedMs = () => ($isTimerRunning.get() ? Date.now() - startedAt : $currentTime.get() * 1000)
  const schedule = () => {
    timer = setTimeout(
      () => {
        schedule()
        $currentTime.set(Math.floor(elapsedMs() / 1000))
      },
      1000 - (elapsedMs() % 1000)
    )
  }
  const run = (fromMs: number) => {
    clearTimeout(timer)
    startedAt = Date.now() - fromMs
    $isTimerRunning.set(true)
    schedule()
  }

  const start = () => {
    if ($isTimerRunning.get()) return
    run($currentTime.get() * 1000)
  }
  const pause = () => {
    clearTimeout(timer)
    $isTimerRunning.set(false)
  }
  const clear = () => {
    pause()
    $currentTime.set(0)
  }
  const restoreState = (state: { currentTime: number; isTimerRunning: boolean; elapsedMs?: number }) => {
    pause()
    $currentTime.set(state.currentTime)
    if (state.isTimerRunning) run(state.elapsedMs ?? state.currentTime * 1000)
  }

  return {
    $currentTime,
    $isTimerRunning,
    elapsedMs,
    start,
    pause,
    clear,
    restoreState,
  }
}

export const $timeServer = createTimeServer()
