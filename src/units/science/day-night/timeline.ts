import { formatHour } from '../../../core/clock'
import { wrapHour } from '../../../core/time'
import { moonShape, sunShape } from './pictures'

/** 時間軸最右邊停在午夜前一點點，不然 24 點會變成 0 點，把手就跳到最左邊 */
const LAST_HOUR = 23.99

/** 手指在時間軸上的位置換成時間。x 從軌道左端算起。 */
export function hourAtPosition(x: number, trackWidth: number): number {
  return Math.min(LAST_HOUR, Math.max(0, (x / trackWidth) * 24))
}

/** 24 小時的時間軸。拖動或點一下時，用 onChange 通知想去的時間；onHold 通知手指按下或放開。 */
export function createTimeline(
  container: HTMLElement,
  { onChange, onHold }: { onChange: (hour: number) => void; onHold: (holding: boolean) => void },
): { update: (hour: number) => void } {
  container.innerHTML = `
    <div class="timeline-bar">
      <div class="timeline-track">
        <svg class="timeline-icon" style="left: 8%" viewBox="-50 -50 100 100" aria-hidden="true">${moonShape}</svg>
        <svg class="timeline-icon" style="left: 50%" viewBox="-50 -50 100 100" aria-hidden="true">${sunShape}</svg>
        <svg class="timeline-icon" style="left: 92%" viewBox="-50 -50 100 100" aria-hidden="true">${moonShape}</svg>
        <div class="timeline-handle" role="slider" tabindex="0" aria-label="台灣的時間"
          aria-valuemin="0" aria-valuemax="24">
          <svg class="handle-sun" viewBox="-50 -50 100 100" aria-hidden="true">${sunShape}</svg>
          <svg class="handle-moon" viewBox="-50 -50 100 100" aria-hidden="true">${moonShape}</svg>
        </div>
      </div>
    </div>
  `
  const bar = container.querySelector<HTMLElement>('.timeline-bar')!
  const track = container.querySelector<HTMLElement>('.timeline-track')!
  const handle = container.querySelector<HTMLElement>('.timeline-handle')!
  let current = 0
  let activePointer: number | null = null
  /** 按在把手上時，手指和把手中心的距離；保留它，把手才不會一按就跳 */
  let grabOffset = 0

  const moveTo = (clientX: number) => {
    const rect = track.getBoundingClientRect()
    onChange(hourAtPosition(clientX - grabOffset - rect.left, rect.width))
  }

  bar.addEventListener('pointerdown', (event) => {
    if (activePointer !== null || event.button !== 0) return
    activePointer = event.pointerId
    bar.setPointerCapture(event.pointerId)
    onHold(true)
    // 用距離判斷有沒有按到把手。手機會把旁邊的觸控吸到把手上，不能看 event.target
    const rect = handle.getBoundingClientRect()
    const offset = event.clientX - (rect.left + rect.width / 2)
    if (Math.abs(offset) <= rect.width / 2) {
      grabOffset = offset
    } else {
      grabOffset = 0
      moveTo(event.clientX)
    }
  })
  bar.addEventListener('pointermove', (event) => {
    if (event.pointerId === activePointer) moveTo(event.clientX)
  })
  const end = (event: PointerEvent) => {
    if (event.pointerId !== activePointer) return
    activePointer = null
    onHold(false)
  }
  bar.addEventListener('pointerup', end)
  bar.addEventListener('pointercancel', end)
  bar.addEventListener('lostpointercapture', end)

  handle.addEventListener('keydown', (event) => {
    const step = { ArrowRight: 0.5, ArrowUp: 0.5, ArrowLeft: -0.5, ArrowDown: -0.5 }[event.key]
    if (step === undefined) return
    event.preventDefault()
    onChange(wrapHour(current + step))
  })

  return {
    update(hour) {
      current = hour
      handle.style.left = `${(hour / 24) * 100}%`
      handle.classList.toggle('is-night', hour < 6 || hour >= 18)
      handle.setAttribute('aria-valuenow', hour.toFixed(1))
      handle.setAttribute('aria-valuetext', formatHour(hour))
    },
  }
}
