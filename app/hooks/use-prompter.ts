import { useEffect } from 'react'
import { toast } from '~/components/ui/toast'
import { loadDisplay } from '~/stores/display'
import { $deviceRole, loadSetlist } from '~/stores/setlist'
import { $wakeLockStatus } from '~/stores/ui'
import type { DeviceRole } from '~/types'

/** 载入本机保存的歌单和显示设置，并保持屏幕常亮 */
export function usePrompter(role: DeviceRole) {
  useEffect(() => {
    $deviceRole.set(role)
    loadSetlist()
    loadDisplay()
  }, [role])

  useEffect(keepAwake, [])
}

const warn = (title: string) => toast.warning(title, { description: '请在系统设置中关闭自动锁屏。' })

const keepAwake = () => {
  if (!('wakeLock' in navigator)) {
    $wakeLockStatus.set('unsupported')
    warn('此浏览器不支持屏幕常亮')
    return
  }
  let lock: WakeLockSentinel | undefined
  let pending = false
  let stopped = false
  let warned = false

  const acquire = async (event?: Event) => {
    if (pending || document.visibilityState !== 'visible' || (lock && !lock.released)) return
    pending = true
    try {
      lock = await navigator.wakeLock.request('screen')
      if (stopped) {
        lock.release()
        return
      }
      $wakeLockStatus.set('active')
      lock.addEventListener('release', () => $wakeLockStatus.set('blocked'))
    } catch {
      $wakeLockStatus.set('blocked')
      // 有的浏览器要等用户点过页面才允许，点过仍失败才提醒
      if (event?.type === 'pointerup' && !warned) {
        warned = true
        warn('系统拒绝了屏幕常亮')
      }
    } finally {
      pending = false
    }
  }

  acquire()
  // 切到后台时浏览器会自动释放，回到前台要重新申请
  document.addEventListener('visibilitychange', acquire)
  document.addEventListener('pointerup', acquire)
  return () => {
    stopped = true
    document.removeEventListener('visibilitychange', acquire)
    document.removeEventListener('pointerup', acquire)
    lock?.release()
  }
}
