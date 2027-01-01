import type { GlobePlacement } from '../../../core/globe'

/** 上方留給指示文字的高度 */
const TOP_SPACE = 84
const BOTTOM_SPACE = 24
/** 台灣標記轉到左右兩側時，會超出地球邊緣這麼多 */
const MARKER_OVERHANG = 32

export interface StageLayout extends GlobePlacement {
  sunX: number
  sunRadius: number
}

/** 依畫面大小決定太陽和地球的位置。太陽永遠在左邊，和地球一樣高。 */
export function layoutStage(width: number, height: number): StageLayout {
  // 直向手機很窄，太陽只露出一半，把空間留給地球
  const sunRadius = Math.max(36, Math.min(width * 0.13, height * 0.22, 110))
  const portrait = width < height
  const sunX = portrait ? 0 : sunRadius * 1.3
  // 太陽的光芒畫到 1.45 倍半徑
  const left = sunX + sunRadius * 1.45 + MARKER_OVERHANG
  const right = width - MARKER_OVERHANG
  const radius = Math.max(
    60,
    Math.min((right - left) / 2, (height - TOP_SPACE - BOTTOM_SPACE) / 2, 420),
  )
  return {
    width,
    height,
    sunX,
    sunRadius,
    radius,
    centerX: (left + right) / 2,
    centerY: TOP_SPACE + (height - TOP_SPACE - BOTTOM_SPACE) / 2,
  }
}
