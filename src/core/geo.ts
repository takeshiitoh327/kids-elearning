/** 經緯度與畫面位置的換算，純函式。 */

export interface Vec3 {
  x: number
  y: number
  z: number
}

/** 台灣本島中心附近 */
export const TAIWAN = { latitude: 23.7, longitude: 121 } as const

/**
 * 地球轉了 rotation 弧度之後，某個經緯度在單位球上的位置。
 * x 往右、y 往上（北方）、z 朝向看的人；z 小於 0 就是在地球背面。
 * 和 Three.js 的 SphereGeometry 搭配標準世界地圖貼圖的方向一致。
 */
export function positionOnGlobe(latitude: number, longitude: number, rotation: number): Vec3 {
  const lat = (latitude * Math.PI) / 180
  const angle = (longitude * Math.PI) / 180 + rotation
  return {
    x: Math.cos(lat) * Math.cos(angle),
    y: Math.sin(lat),
    z: -Math.cos(lat) * Math.sin(angle),
  }
}
