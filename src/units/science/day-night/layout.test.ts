import { describe, expect, it } from 'vitest'
import { layoutSpace } from './layout'

describe('layoutSpace', () => {
  it.each([
    ['小手機直向', 320, 260],
    ['手機直向', 390, 420],
    ['手機橫向', 640, 240],
    ['小手機橫向', 440, 210],
    ['平板直向', 768, 620],
    ['平板橫向', 700, 660],
    ['電腦', 1500, 960],
  ])('%s：地球完整、太陽在左邊且不重疊', (_name, width, height) => {
    const { centerX, centerY, radius, sunX, sunRadius } = layoutSpace(width, height)
    expect(radius).toBeGreaterThan(80)
    expect(centerX - radius).toBeGreaterThan(sunX + sunRadius)
    expect(centerX + radius).toBeLessThan(width)
    expect(centerY - radius).toBeGreaterThan(0)
    expect(centerY + radius).toBeLessThan(height)
  })
})
