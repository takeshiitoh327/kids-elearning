import { describe, expect, it } from 'vitest'
import { positionOnGlobe, TAIWAN } from './geo'
import {
  globeRotation,
  radiansToHours,
  subsolarLongitude,
  wrapHour,
  wrapLongitude,
} from './time'

describe('wrapHour', () => {
  it.each([
    [0, 0],
    [24, 0],
    [25.5, 1.5],
    [-1, 23],
    [-49, 23],
    [-1e-20, 0],
  ])('%d 點收成 %d 點', (input, expected) => {
    expect(wrapHour(input)).toBeCloseTo(expected)
  })
})

describe('wrapLongitude', () => {
  it.each([
    [300, -60],
    [180, -180],
    [-190, 170],
  ])('%d 度收成 %d 度', (input, expected) => {
    expect(wrapLongitude(input)).toBeCloseTo(expected)
  })
})

describe('太陽直射經度', () => {
  it.each([
    [12, 120],
    [18, 30],
    [0, -60],
    [24, -60],
  ])('台灣 %d 點時是 %d 度', (hour, longitude) => {
    expect(subsolarLongitude(hour)).toBeCloseTo(longitude)
  })
})

describe('地球轉動', () => {
  const taiwanAt = (hour: number) =>
    positionOnGlobe(TAIWAN.latitude, TAIWAN.longitude, globeRotation(hour))

  it('太陽直射的地方永遠朝左邊的太陽', () => {
    for (let hour = 0; hour < 24; hour += 0.5) {
      const { x, y, z } = positionOnGlobe(0, subsolarLongitude(hour), globeRotation(hour))
      expect(x).toBeCloseTo(-1)
      expect(y).toBeCloseTo(0)
      expect(z).toBeCloseTo(0)
    }
  })

  it('台灣中午在左邊（亮）、半夜在右邊（暗）', () => {
    expect(taiwanAt(12).x).toBeLessThan(-0.9)
    expect(taiwanAt(0).x).toBeGreaterThan(0.9)
  })

  it('台灣傍晚 6 點在正面、早上 6 點和 8 點在背面', () => {
    expect(taiwanAt(18).z).toBeGreaterThan(0.9)
    expect(taiwanAt(6).z).toBeLessThan(-0.9)
    expect(taiwanAt(8).z).toBeLessThan(0)
  })

  it('時間往前走，正面由左往右移動', () => {
    expect(taiwanAt(19).x).toBeGreaterThan(taiwanAt(18).x)
  })

  it('轉一圈是 24 小時', () => {
    expect(radiansToHours(Math.PI * 2)).toBeCloseTo(24)
  })
})
