import { onHorizontalDrag } from '../../../core/drag'
import { startFpsMeter } from '../../../core/fps'
import { positionOnGlobe, TAIWAN } from '../../../core/geo'
import { Globe } from '../../../core/globe'
import { approachHour, globeRotation, radiansToHours, START_HOUR, wrapHour } from '../../../core/time'
import { showMessage } from '../../../ui/message'
import { layoutSpace } from './layout'
import { resetSvg, sunSvg, taiwanSvg } from './pictures'
import { createTimeline } from './timeline'
import { createWindowView } from './window-view'
import './day-night.css'

/** 地球追上時間軸的快慢（毫秒），數字越大越慢 */
const FOLLOW_MS = 70
/** 按「重來」時轉慢一點，看得出是地球轉回去 */
const RESET_MS = 220

/** 第一單元「白天和晚上」。里程碑 2：地球、時間軸、台灣的窗外同步。 */
export async function startDayNight(container: HTMLElement): Promise<void> {
  container.innerHTML = `
    <main class="stage">
      <p class="instruction">用手指轉一轉地球</p>
      <section class="window"></section>
      <button class="reset" type="button">${resetSvg}<span>重來</span></button>
      <div class="space">
        <canvas class="globe" role="img" aria-label="地球，左邊被太陽照亮，右邊是暗的"></canvas>
        <div class="sun">${sunSvg}</div>
        <div class="taiwan" hidden>
          <div class="taiwan-badge">${taiwanSvg}<span>台灣</span></div>
        </div>
        <p class="loading" role="status">地球快來了……</p>
      </div>
      <div class="timeline"></div>
    </main>
  `
  const find = <T extends HTMLElement>(selector: string) => container.querySelector<T>(selector)!
  const space = find('.space')
  const sun = find('.sun')
  const marker = find('.taiwan')

  const globe = new Globe(find<HTMLCanvasElement>('.globe'))

  /** 唯一的狀態：台灣時間。地球、時間軸、窗外都由它算出來，所以一定同步。 */
  let hour = START_HOUR
  /** 正要轉過去的時間；null 表示沒有在自動轉 */
  let target: number | null = null
  let easeMs = FOLLOW_MS
  let layout = layoutSpace(space.clientWidth, space.clientHeight)

  const turnTo = (nextHour: number, speedMs: number) => {
    target = nextHour
    easeMs = speedMs
    requestRender()
  }
  const timeline = createTimeline(find('.timeline'), (next) => turnTo(next, FOLLOW_MS))
  const windowView = createWindowView(find('.window'))

  const render = () => {
    const rotation = globeRotation(hour)
    globe.render(rotation)

    const { x, y, z } = positionOnGlobe(TAIWAN.latitude, TAIWAN.longitude, rotation)
    const left = layout.centerX + x * layout.radius
    const top = layout.centerY - y * layout.radius
    marker.style.transform = `translate(${left}px, ${top}px)`
    marker.classList.toggle('is-behind', z < 0)

    timeline.update(hour)
    windowView.update(hour)
  }

  // 一格畫面最多畫一次；沒在動就不畫，省電
  let scheduled = false
  let lastFrame = 0
  const requestRender = () => {
    if (scheduled) return
    scheduled = true
    lastFrame = performance.now()
    requestAnimationFrame(frame)
  }
  const frame = (now: number) => {
    scheduled = false
    if (target !== null) {
      // 切到別的 App 再回來，間隔會很長，限制住才不會瞬間跳過去
      const elapsed = Math.min(50, Math.max(0, now - lastFrame))
      hour = approachHour(hour, target, elapsed, easeMs)
      if (hour === target) target = null
    }
    render()
    if (target !== null) {
      scheduled = true
      lastFrame = now
      requestAnimationFrame(frame)
    }
  }

  const resize = () => {
    layout = layoutSpace(space.clientWidth, space.clientHeight)
    globe.place(layout)
    sun.style.width = sun.style.height = `${layout.sunRadius * 2}px`
    sun.style.transform = `translate(${layout.sunX - layout.sunRadius}px, ${layout.centerY - layout.sunRadius}px)`
    // 改變畫布大小會清空內容，要在同一格補畫，才不會閃一下
    render()
  }

  try {
    await globe.loadTexture(`${import.meta.env.BASE_URL}textures/earth-blue-marble-2048.jpg`)
  } catch {
    showMessage(container, '地球沒有載入成功', '請確認網路，再重新整理一次。')
    return
  }
  find('.loading').remove()
  marker.hidden = false
  resize()
  new ResizeObserver(resize).observe(space)

  // 手機切到別的 App 再回來，繪圖資源可能被收走，恢復後要重畫
  find('.globe').addEventListener('webglcontextrestored', requestRender)

  onHorizontalDrag(space, (dx) => {
    // 手指移動的距離對應到球面，地球正面會跟著手指走
    target = null
    hour = wrapHour(hour + radiansToHours(dx / layout.radius))
    requestRender()
  })
  find('.reset').addEventListener('click', () => turnTo(START_HOUR, RESET_MS))

  if (new URLSearchParams(location.search).has('fps')) startFpsMeter(find('.stage'), render)
}
