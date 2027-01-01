import { rubyHtml } from '../core/zhuyin'

const shown = new WeakMap<Element, string>()

/** 把文字加上注音放進元素；文字沒變就不動畫面 */
export function setRuby(element: Element, text: string): void {
  if (shown.get(element) === text) return
  shown.set(element, text)
  element.innerHTML = rubyHtml(text)
}
