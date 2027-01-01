import { describe, expect, it } from 'vitest'
import { formatHour } from '../../../core/clock'
import { positionOnGlobe } from '../../../core/geo'
import { approachHour, globeRotation } from '../../../core/time'
import { skyAt } from './sky'
import { hourAtPosition } from './timeline'

const everyHour = Array.from({ length: 24 * 4 }, (_, i) => i / 4)

describe('窗外和地球同步', () => {
  it('窗外的太陽高度，等於台灣面向太陽的程度', () => {
    for (const hour of everyHour) {
      // 太陽在 -x 方向；用時間基準的東經 120 度比較
      const { x } = positionOnGlobe(0, 120, globeRotation(hour))
      expect(skyAt(hour).sunAltitude).toBeCloseTo(-x)
    }
  })

  it('看得到全部星星時，台灣一定在暗的那邊', () => {
    for (const hour of everyHour) {
      const sky = skyAt(hour)
      if (sky.stars > 0) expect(sky.sunAltitude).toBeLessThan(0)
    }
  })
})

describe('skyAt', () => {
  it.each([
    [0, '星空'],
    [4.9, '星空'],
    [6, '日出'],
    [8, '白天'],
    [12, '白天'],
    [18, '日落'],
    [19, '星空'],
    [23.99, '星空'],
  ])('%d 點是%s', (hour, phase) => {
    expect(skyAt(hour).phase).toBe(phase)
  })

  it('日出日落在地平線，中午最高，19 點星星全部出來', () => {
    expect(skyAt(6).sunAltitude).toBeCloseTo(0)
    expect(skyAt(18).sunAltitude).toBeCloseTo(0)
    expect(skyAt(12).sunAltitude).toBeCloseTo(1)
    expect(skyAt(18).stars).toBe(0)
    expect(skyAt(19).stars).toBe(1)
    expect(skyAt(5).stars).toBe(1)
  })
})

describe('時間軸', () => {
  it('位置換成時間，超出兩端會停住', () => {
    expect(hourAtPosition(0, 240)).toBe(0)
    expect(hourAtPosition(120, 240)).toBe(12)
    expect(hourAtPosition(-50, 240)).toBe(0)
    expect(hourAtPosition(999, 240)).toBeLessThan(24)
  })

  it('平順靠近目標，最後剛好停在目標', () => {
    let hour = 20
    for (let i = 0; i < 200; i++) {
      const next = approachHour(hour, 8, 16, 70)
      expect(next).toBeLessThanOrEqual(hour)
      hour = next
    }
    expect(hour).toBe(8)
  })
})

describe('formatHour', () => {
  it.each([
    [0, '半夜 12 點'],
    [5.5, '早上 5 點半'],
    [8, '早上 8 點'],
    [11.9, '中午 12 點'],
    [15.5, '下午 3 點半'],
    [18, '晚上 6 點'],
    [23.9, '半夜 12 點'],
  ])('%d 顯示成 %s', (hour, text) => {
    expect(formatHour(hour)).toBe(text)
  })
})
