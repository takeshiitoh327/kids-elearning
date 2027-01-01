/**
 * 時間與地球轉動的換算。全部是純函式，不依賴畫面。
 *
 * 第一版簡化：地軸傾斜 0 度，所以日出固定 06:00、日落固定 18:00。
 * 「時間」一律指台灣時間（小時，可帶小數）。
 */

/** 計算用的台灣經度（東經 120 度，也就是台灣標準時間的基準） */
const TAIWAN_TIME_LONGITUDE = 120
const DEGREES_PER_HOUR = 15

/** 「重來」和開場的時間：早上 8 點 */
export const START_HOUR = 8

/** 把任何小時數收進 0（含）到 24（不含） */
export function wrapHour(hour: number): number {
  const wrapped = ((hour % 24) + 24) % 24
  // 極小的負數加 24 後會因為浮點數誤差剛好等於 24
  return wrapped === 24 ? 0 : wrapped
}

/** 把任何角度收進 -180（含）到 180（不含） */
export function wrapLongitude(degrees: number): number {
  return ((((degrees + 180) % 360) + 360) % 360) - 180
}

/** 太陽直射的經度（東經為正） */
export function subsolarLongitude(taiwanHour: number): number {
  return wrapLongitude(TAIWAN_TIME_LONGITUDE + (12 - taiwanHour) * DEGREES_PER_HOUR)
}

/**
 * 地球模型要轉的角度（弧度），讓太陽直射的經度剛好朝向畫面左側的太陽。
 * 時間往前走，角度變大：從北極上方看是逆時針，從正面看是由左往右。
 */
export function globeRotation(taiwanHour: number): number {
  return ((180 - subsolarLongitude(taiwanHour)) * Math.PI) / 180
}

/** 地球轉了多少弧度，等於過了幾小時（轉一圈 24 小時） */
export function radiansToHours(radians: number): number {
  return (radians * 12) / Math.PI
}

/**
 * 從目前時間平順地靠近目標時間，回傳這一格畫面的新時間。
 * 不會跨過午夜，方向和時間軸把手移動的方向一致。夠近時直接等於目標。
 */
export function approachHour(
  hour: number,
  target: number,
  elapsedMs: number,
  easeMs: number,
): number {
  const next = target + (hour - target) * Math.exp(-elapsedMs / easeMs)
  return Math.abs(next - target) < 0.01 ? target : next
}
