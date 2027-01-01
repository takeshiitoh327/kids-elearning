/** 整頁的中文說明，用在地球無法顯示的時候，避免留白畫面。 */
export function showMessage(container: HTMLElement, title: string, detail: string): void {
  const box = document.createElement('main')
  box.className = 'message'
  const heading = document.createElement('h1')
  heading.textContent = title
  const text = document.createElement('p')
  text.textContent = detail
  box.append(heading, text)
  container.replaceChildren(box)
}
