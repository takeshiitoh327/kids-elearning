/**
 * 單指左右拖曳。只追蹤第一根手指，小孩整個手掌放上來也不會亂跳。
 * onMove 會收到和上一次相比，往右移動了多少 CSS 像素。
 */
export function onHorizontalDrag(
  element: HTMLElement,
  handlers: {
    onMove: (dx: number) => void
    /** 手指按下是 true，放開是 false */
    onHold: (holding: boolean) => void
  },
): void {
  let activePointer: number | null = null
  let lastX = 0

  element.addEventListener('pointerdown', (event) => {
    if (activePointer !== null || event.button !== 0) return
    activePointer = event.pointerId
    lastX = event.clientX
    element.setPointerCapture(event.pointerId)
    element.classList.add('is-dragging')
    handlers.onHold(true)
  })

  element.addEventListener('pointermove', (event) => {
    if (event.pointerId !== activePointer) return
    handlers.onMove(event.clientX - lastX)
    lastX = event.clientX
  })

  const end = (event: PointerEvent) => {
    if (event.pointerId !== activePointer) return
    activePointer = null
    element.classList.remove('is-dragging')
    handlers.onHold(false)
  }
  element.addEventListener('pointerup', end)
  element.addEventListener('pointercancel', end)
  element.addEventListener('lostpointercapture', end)
}
