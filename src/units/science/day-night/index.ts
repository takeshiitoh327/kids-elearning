import { onHorizontalDrag } from '../../../core/drag'
import { startFpsMeter } from '../../../core/fps'
import { positionOnGlobe, TAIWAN } from '../../../core/geo'
import { Globe } from '../../../core/globe'
import { approachHour, globeRotation, radiansToHours, START_HOUR, wrapHour } from '../../../core/time'
import { rubyHtml } from '../../../core/zhuyin'
import { showMessage } from '../../../ui/message'
import { layoutSpace } from './layout'
import { createGuide } from './guide'
import {
  arrowSvg,
  flagSvg,
  hintSvg,
  listenSvg,
  resetSvg,
  starSvg,
  sunSvg,
  taiwanSvg,
} from './pictures'
import { createTimeline } from './timeline'
import { createWindowView } from './window-view'
import './day-night.css'

/** 地球追上時間軸的快慢（毫秒），數字越大越慢 */
const FOLLOW_MS = 70
/** 按「重來」時轉慢一點，看得出是地球轉回去 */
const RESET_MS = 220
/** 重播時轉一圈的時間 */
const SPIN_MS = 7000

/** 第一單元「白天和晚上」。地球、時間軸、窗外同步，再加上任務。 */
export async function startDayNight(container: HTMLElement): Promise<void> {
  container.innerHTML = `
    <main class="stage">
      <div class="task">
        <p class="task-text" aria-live="polite"></p>
        <p class="task-hint" aria-live="polite"></p>
      </div>
      <div class="tools">
        <button class="button listen" type="button" hidden aria-label="唸給我聽">${listenSvg}<small>唸給我聽</small></button>
        <button class="button hint" type="button" hidden aria-label="提示">${hintSvg}<span>${rubyHtml('提示')}</span></button>
        <button class="button again" type="button" hidden aria-label="再玩任務">${flagSvg}<span>${rubyHtml('再玩')}</span></button>
      </div>
      <section class="window"></section>
      <button class="button reset" type="button" aria-label="重來">${resetSvg}<span>${rubyHtml('重來')}</span></button>
      <div class="space">
        <canvas class="globe" role="img" aria-label="地球，左邊被太陽照亮，右邊是暗的"></canvas>
        <div class="sun">${sunSvg}</div>
        <div class="taiwan" hidden>
          <div class="taiwan-badge">${taiwanSvg}<span>${rubyHtml('台灣')}</span></div>
        </div>
        <div class="arrow" hidden>${arrowSvg}</div>
        <button class="button button-wide next" type="button" hidden>${starSvg}<span>${rubyHtml('下一題')}</span></button>
        <p class="loading" role="status">地球快來了……</p>
      </div>
      <div class="timeline"></div>
      <div class="quiz" role="dialog" aria-label="最後一題" hidden></div>
    </main>
  `
  const find = <T extends HTMLElement>(selector: string) => container.querySelector<T>(selector)!
  const space = find('.space')
  const sun = find('.sun')
  const marker = find('.taiwan')
  const arrow = find('.arrow')

  const globe = new Globe(find<HTMLCanvasElement>('.globe'))

  /** 唯一的狀態：台灣時間。地球、時間軸、窗外都由它算出來，所以一定同步。 */
  let hour = START_HOUR
  /** 自動轉動：每一格畫面更新 hour，轉完回傳 true；null 表示沒有在自動轉 */
  let motion: ((now: number, elapsed: number) => boolean) | null = null
  /** 重播時不讓小孩拖，才看得清楚 */
  let locked = false
  /** 正按著的手指數，地球和時間軸可以同時按 */
  let holds = 0
  let layout = layoutSpace(space.clientWidth, space.clientHeight)

  const turnTo = (target: number, easeMs: number) => {
    if (locked) return
    guide.unsettle()
    motion = (_now, elapsed) => {
      hour = approachHour(hour, target, elapsed, easeMs)
      return hour === target
    }
    requestRender()
  }

  const spinOnce = () =>
    new Promise<void>((resolve) => {
      const from = hour
      let start: number | null = null
      locked = true
      motion = (now) => {
        start ??= now
        const progress = Math.min(1, (now - start) / SPIN_MS)
        hour = progress === 1 ? from : wrapHour(from + progress * 24)
        if (progress < 1) return false
        locked = false
        resolve()
        return true
      }
      requestRender()
    })

  const onHold = (holding: boolean) => {
    holds += holding ? 1 : -1
    if (holding) guide.unsettle()
    else guide.settle()
  }

  const timeline = createTimeline(find('.timeline'), {
    onChange: (next) => turnTo(next, FOLLOW_MS),
    onHold,
  })
  const windowView = createWindowView(find('.window'))
  const guide = createGuide(find('.stage'), {
    getHour: () => hour,
    isMoving: () => holds > 0 || motion !== null,
    turnTo: (next) => turnTo(next, RESET_MS),
    spinOnce,
  })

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
    guide.update()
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
    if (motion) {
      // 切到別的 App 再回來，間隔會很長，限制住才不會瞬間跳過去
      const elapsed = Math.min(50, Math.max(0, now - lastFrame))
      if (motion(now, elapsed)) {
        motion = null
        guide.settle()
      }
    }
    render()
    if (motion) {
      scheduled = true
      lastFrame = now
      requestAnimationFrame(frame)
    }
  }

  const resize = () => {
    layout = layoutSpace(space.clientWidth, space.clientHeight)
    globe.place(layout)
    arrow.style.width = `${layout.radius * 1.5}px`
    arrow.style.left = `${layout.centerX}px`
    arrow.style.top = `${layout.centerY}px`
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

  onHorizontalDrag(space, {
    onMove: (dx) => {
      if (locked) return
      // 手指移動的距離對應到球面，地球正面會跟著手指走
      motion = null
      hour = wrapHour(hour + radiansToHours(dx / layout.radius))
      requestRender()
    },
    onHold,
  })
  find('.reset').addEventListener('click', () => turnTo(START_HOUR, RESET_MS))
  guide.start()

  if (new URLSearchParams(location.search).has('fps')) startFpsMeter(find('.stage'), render)
}
