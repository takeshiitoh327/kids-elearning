/** 台灣的窗外：某個時間的天空長什麼樣子。純函式，不依賴畫面。 */

export type SkyPhase = '日出' | '白天' | '日落' | '星空'

export type Rgb = readonly [number, number, number]

export interface Sky {
  phase: SkyPhase
  /** 太陽的左右位置：0 是剛升起（東邊），1 是剛落下（西邊），晚上會超出這個範圍 */
  sunProgress: number
  /** 太陽的高度：1 最高（中午），0 在地平線，小於 0 在地平線下 */
  sunAltitude: number
  /** 星星的明顯程度，0 到 1 */
  stars: number
  /** 天空上方和靠近地平線的顏色 */
  top: Rgb
  horizon: Rgb
}

const NIGHT = { top: [10, 16, 48], horizon: [30, 42, 92] } as const
const TWILIGHT = { top: [92, 108, 176], horizon: [255, 150, 84] } as const
const DAY = { top: [58, 150, 232], horizon: [176, 224, 252] } as const

/** 天空顏色的關鍵時間，中間用漸變補起來 */
const SKY_COLORS: ReadonlyArray<{ hour: number; top: Rgb; horizon: Rgb }> = [
  { hour: 0, ...NIGHT },
  { hour: 5, ...NIGHT },
  { hour: 6, ...TWILIGHT },
  { hour: 7.5, ...DAY },
  { hour: 16.5, ...DAY },
  { hour: 18, ...TWILIGHT },
  { hour: 19, ...NIGHT },
  { hour: 24, ...NIGHT },
]

export function skyAt(hour: number): Sky {
  const next = Math.max(
    1,
    SKY_COLORS.findIndex((key) => hour <= key.hour),
  )
  const from = SKY_COLORS[next - 1]!
  const to = SKY_COLORS[next]!
  const t = (hour - from.hour) / (to.hour - from.hour)

  return {
    phase: phaseAt(hour),
    sunProgress: (hour - 6) / 12,
    sunAltitude: Math.sin(((hour - 6) / 12) * Math.PI),
    // 日落半小時後開始出現，19 點全部出來；清晨相反
    stars: clamp01(Math.abs(hour - 12) * 2 - 13),
    top: mix(from.top, to.top, t),
    horizon: mix(from.horizon, to.horizon, t),
  }
}

function phaseAt(hour: number): SkyPhase {
  if (hour >= 5 && hour < 7) return '日出'
  if (hour >= 7 && hour < 17) return '白天'
  if (hour >= 17 && hour < 19) return '日落'
  return '星空'
}

function clamp01(value: number): number {
  return Math.min(1, Math.max(0, value))
}

function mix(a: Rgb, b: Rgb, t: number): Rgb {
  const at = (i: 0 | 1 | 2) => Math.round(a[i] + (b[i] - a[i]) * t)
  return [at(0), at(1), at(2)]
}
