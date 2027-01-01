import { describe, expect, it } from 'vitest'
import { layoutStage } from './layout'

describe('layoutStage', () => {
  it.each([
    ['小手機直向', 320, 568],
    ['手機直向', 390, 760],
    ['手機橫向', 844, 340],
    ['平板直向', 768, 1024],
    ['平板橫向', 1024, 768],
    ['電腦', 1920, 1080],
  ])('%s：地球完整、太陽在左邊且不重疊', (_name, width, height) => {
    const { centerX, centerY, radius, sunX, sunRadius } = layoutStage(width, height)
    expect(radius).toBeGreaterThan(90)
    expect(centerX - radius).toBeGreaterThan(sunX + sunRadius)
    expect(centerX + radius).toBeLessThan(width)
    expect(centerY - radius).toBeGreaterThan(0)
    expect(centerY + radius).toBeLessThan(height)
  })
})
