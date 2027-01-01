/** 檢查裝置能不能用 WebGL2 */
export function supportsWebGL2(): boolean {
  try {
    const gl = document.createElement('canvas').getContext('webgl2')
    // 用完立刻釋放，避免占用手機有限的繪圖資源
    gl?.getExtension('WEBGL_lose_context')?.loseContext()
    return gl !== null
  } catch {
    return false
  }
}
