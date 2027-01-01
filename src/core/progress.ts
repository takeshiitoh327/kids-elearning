/** 進度存在 localStorage。無痕模式或空間不足時會失敗，失敗就當作沒有進度。 */
const PREFIX = 'kids-elearning:'

export function loadProgress(unit: string): number {
  try {
    const value = Number(localStorage.getItem(PREFIX + unit))
    return Number.isInteger(value) && value > 0 ? value : 0
  } catch {
    return 0
  }
}

export function saveProgress(unit: string, step: number): void {
  try {
    localStorage.setItem(PREFIX + unit, String(step))
  } catch {
    // 存不了也能繼續玩
  }
}
