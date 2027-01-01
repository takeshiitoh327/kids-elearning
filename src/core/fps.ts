/** 網址加上 ?fps 才會出現的流暢度數字，給大人測試用。 */
export function startFpsMeter(container: HTMLElement, renderFrame: () => void): void {
  const label = document.createElement('output')
  label.className = 'fps'
  label.textContent = '每秒 … 格'
  container.append(label)

  let frames = 0
  let since = performance.now()
  const tick = (now: number) => {
    // 平常只有轉動時才重畫；測試時每一格都畫，數字才有意義
    renderFrame()
    frames++
    if (now - since >= 1000) {
      label.textContent = `每秒 ${Math.round((frames * 1000) / (now - since))} 格`
      frames = 0
      since = now
    }
    requestAnimationFrame(tick)
  }
  requestAnimationFrame(tick)
}
