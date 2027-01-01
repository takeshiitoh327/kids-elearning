import { describe, expect, it } from 'vitest'
import { hintText, isInRange, isNear, MISSIONS, wayTo } from './missions'

const [noon, dark, dawn] = MISSIONS as [
  (typeof MISSIONS)[0],
  (typeof MISSIONS)[0],
  (typeof MISSIONS)[0],
]

describe('任務範圍', () => {
  it('符合規格的台灣時間', () => {
    expect([10.9, 11, 13, 13.1].map((h) => isInRange(noon, h))).toEqual([false, true, true, false])
    expect([18.9, 19, 23, 23.1].map((h) => isInRange(dark, h))).toEqual([false, true, true, false])
    expect([5.4, 5.5, 7, 7.1].map((h) => isInRange(dawn, h))).toEqual([false, true, true, false])
  })
})

describe('提示', () => {
  it('順著地球真正的方向，接續前一題都是往右', () => {
    expect(wayTo(noon, 8)).toEqual({ toRight: true, hours: 3 })
    expect(wayTo(dark, 12)).toEqual({ toRight: true, hours: 7 })
    // 跨過半夜
    expect(wayTo(dawn, 20)).toEqual({ toRight: true, hours: 9.5 })
  })

  it('轉過頭就往左', () => {
    expect(wayTo(noon, 15)).toEqual({ toRight: false, hours: 2 })
    expect(wayTo(dark, 0.5)).toEqual({ toRight: false, hours: 1.5 })
  })

  it('照著提示的方向轉，一定轉得到', () => {
    for (const mission of MISSIONS) {
      for (let hour = 0; hour < 24; hour += 0.25) {
        const { toRight, hours } = wayTo(mission, hour)
        if (isInRange(mission, hour)) continue
        const arrived = (hour + (toRight ? hours : -hours) + 24) % 24
        expect(isInRange(mission, arrived)).toBe(true)
      }
    }
  })

  it('三層提示，進入範圍後收起來', () => {
    expect(hintText(noon, 0, 8)).toBe('')
    expect(hintText(noon, 1, 8)).toBe('往右轉一點')
    expect(hintText(noon, 1, 10)).toBe('再轉一點點')
    expect(hintText(noon, 1, 15)).toBe('往左轉一點')
    expect(hintText(noon, 2, 8)).toBe('讓台灣面對太陽')
    expect(hintText(noon, 3, 8)).toBe('照著箭頭轉')
    expect(hintText(noon, 3, 12)).toBe('')
    expect(isNear(noon, 12)).toBe(false)
  })
})
