import type { GlobePlacement } from '../../../core/globe'

/** 台灣標記轉到左右兩側時，會超出地球邊緣這麼多 */
const MARKER_OVERHANG = 32
/** 台灣標記的牌子會比地球高一點 */
const TOP_SPACE = 20
const BOTTOM_SPACE = 8

export interface SpaceLayout extends GlobePlacement {
  sunX: number
  sunRadius: number
}

/** 依可用空間決定太陽和地球的位置。太陽永遠在左邊，和地球一樣高。 */
export function layoutSpace(width: number, height: number): SpaceLayout {
  const sunRadius = Math.max(32, Math.min(width * 0.13, height * 0.22, 110))
  // 手機很窄，太陽只露出一半，把空間留給地球
  const sunX = width < 520 ? 0 : sunRadius * 1.3
  // 太陽的光芒畫到 1.45 倍半徑
  const left = sunX + sunRadius * 1.45 + MARKER_OVERHANG
  const right = width - MARKER_OVERHANG
  const availableHeight = height - TOP_SPACE - BOTTOM_SPACE
  const radius = Math.max(50, Math.min((right - left) / 2, availableHeight / 2, 420))
  return {
    width,
    height,
    sunX,
    sunRadius,
    radius,
    centerX: (left + right) / 2,
    centerY: TOP_SPACE + availableHeight / 2,
  }
}
