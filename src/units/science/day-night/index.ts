import { onHorizontalDrag } from '../../../core/drag'
import { startFpsMeter } from '../../../core/fps'
import { positionOnGlobe, TAIWAN } from '../../../core/geo'
import { Globe } from '../../../core/globe'
import { globeRotation, radiansToHours, START_HOUR, wrapHour } from '../../../core/time'
import { showMessage } from '../../../ui/message'
import { layoutStage } from './layout'
import { sunSvg, taiwanSvg } from './pictures'
import './day-night.css'

/** 第一單元「白天和晚上」。里程碑 1：可以拖著轉的地球。 */
export async function startDayNight(container: HTMLElement): Promise<void> {
  container.innerHTML = `
    <main class="stage">
      <canvas class="globe" role="img" aria-label="地球，左邊被太陽照亮，右邊是暗的"></canvas>
      <div class="sun">${sunSvg}</div>
      <div class="taiwan" hidden>
        <div class="taiwan-badge">${taiwanSvg}<span>台灣</span></div>
      </div>
      <p class="instruction">用手指轉一轉地球</p>
      <p class="loading" role="status">地球快來了……</p>
    </main>
  `
  const stage = container.querySelector<HTMLElement>('.stage')!
  const sun = container.querySelector<HTMLElement>('.sun')!
  const marker = container.querySelector<HTMLElement>('.taiwan')!

  const globe = new Globe(container.querySelector<HTMLCanvasElement>('.globe')!)
  try {
    await globe.loadTexture(`${import.meta.env.BASE_URL}textures/earth-blue-marble-2048.jpg`)
  } catch {
    showMessage(container, '地球沒有載入成功', '請確認網路，再重新整理一次。')
    return
  }
  container.querySelector('.loading')!.remove()
  marker.hidden = false

  /** 唯一的狀態：台灣時間。地球轉到哪裡都由它算出來。 */
  let hour = START_HOUR
  let layout = layoutStage(stage.clientWidth, stage.clientHeight)

  const render = () => {
    const rotation = globeRotation(hour)
    globe.render(rotation)

    const { x, y, z } = positionOnGlobe(TAIWAN.latitude, TAIWAN.longitude, rotation)
    const left = layout.centerX + x * layout.radius
    const top = layout.centerY - y * layout.radius
    marker.style.transform = `translate(${left}px, ${top}px)`
    marker.classList.toggle('is-behind', z < 0)
  }

  // 一格畫面最多畫一次；沒在動就不畫，省電
  let scheduled = false
  const requestRender = () => {
    if (scheduled) return
    scheduled = true
    requestAnimationFrame(() => {
      scheduled = false
      render()
    })
  }

  const resize = () => {
    layout = layoutStage(stage.clientWidth, stage.clientHeight)
    globe.place(layout)
    sun.style.width = sun.style.height = `${layout.sunRadius * 2}px`
    sun.style.transform = `translate(${layout.sunX - layout.sunRadius}px, ${layout.centerY - layout.sunRadius}px)`
    // 改變畫布大小會清空內容，要在同一格補畫，才不會閃一下
    render()
  }
  resize()
  new ResizeObserver(resize).observe(stage)

  // 手機切到別的 App 再回來，繪圖資源可能被收走，恢復後要重畫
  stage.querySelector('.globe')!.addEventListener('webglcontextrestored', requestRender)

  onHorizontalDrag(stage, (dx) => {
    // 手指移動的距離對應到球面，地球正面會跟著手指走
    hour = wrapHour(hour + radiansToHours(dx / layout.radius))
    requestRender()
  })

  if (new URLSearchParams(location.search).has('fps')) startFpsMeter(stage, render)
}
