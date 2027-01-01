/** 自己畫的圖示。台灣輪廓由 Natural Earth 的海岸線簡化而來，見 CREDITS.md。 */

const rays = Array.from(
  { length: 12 },
  (_, i) => `<path d="M0 -58 L7 -69 L0 -84 L-7 -69 Z" transform="rotate(${i * 30})"/>`,
).join('')

export const sunSvg = `
  <svg viewBox="-50 -50 100 100" role="img" aria-label="太陽">
    <g fill="#ffc93c" transform="scale(0.86)">${rays}</g>
    <circle r="50" fill="#ffb400"/>
    <circle r="43" fill="#ffdc5e"/>
  </svg>
`

/** 小圖示用的太陽和月亮，都畫在 -50 到 50 的方框裡 */
export const sunShape = `
  <g fill="#ffb400" transform="scale(0.57)">${rays}</g>
  <circle r="29" fill="#ffb400"/>
  <circle r="24" fill="#ffdc5e"/>
`
export const moonShape = `
  <path d="M12 -40A40 40 0 1 0 38 18A33 33 0 0 1 12 -40Z" fill="#ffe27a" stroke="#b58a12" stroke-width="3"/>
`

export const resetSvg = `
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M6 7.5A8 8 0 1 1 4 13" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/>
    <path d="M5 2.5V9H11.5Z" fill="currentColor"/>
  </svg>
`

export const taiwanSvg = `
  <svg viewBox="-1 -1 23.2 42" aria-hidden="true">
    <path d="M20.1 4L19 5.7L19.1 7.6L19.8 8.1L18.7 10.1L18.6 11.7L16.8 14.3L17.1 15L14.6 25.3L12.2 29.7L9.8 32.4L9 34.5L8.5 40L7 39.5L7 37.5L6.2 35.4L5 33.8L3.5 33.2L2.5 32L3 32.4L2 31.1L1 27.3L1.3 26.9L0 26.5L0.5 26L0.1 25.1L0.6 23.5L1.1 23.2L0.7 23L1.2 22.8L0.8 20.9L1.4 18L7 8.1L8.4 7.3L10.9 2.8L14.3 1.5L15 1.8L14.5 1.2L15 0.5L16.6 0L17.8 1.5L20.1 2.1L20.1 3L21.2 3.4L20.3 3.8Z"/>
  </svg>
`

export const listenSvg = `
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M3 9v6h4l5 4.5v-15L7 9Z" fill="currentColor"/>
    <path d="M15.5 8.5a5 5 0 0 1 0 7M18 5.5a9 9 0 0 1 0 13" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>
  </svg>
`

export const hintSvg = `
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M12 2a7 7 0 0 0-4 12.7V17h8v-2.3A7 7 0 0 0 12 2Z" fill="#ffc61a" stroke="currentColor" stroke-width="1.8"/>
    <path d="M9 19.5h6M10 22h4" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
  </svg>
`

export const flagSvg = `
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M6 22V3" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/>
    <path d="M7.5 3.5H20L16.5 8.5L20 13.5H7.5Z" fill="#e8456b"/>
  </svg>
`

export const starSvg = `
  <svg class="star" viewBox="-12 -12 24 24" aria-hidden="true">
    <path d="M0 -11L3.2 -3.8L11 -3L5.2 2.2L6.9 10L0 6L-6.9 10L-5.2 2.2L-11 -3L-3.2 -3.8Z" fill="#ff9d00" stroke="#7a4300" stroke-width="1.4" stroke-linejoin="round"/>
  </svg>
`

/** 提示第三層：畫在地球上的箭頭，預設往右，往左時整個翻面 */
export const arrowSvg = `
  <svg viewBox="0 0 200 70" aria-hidden="true">
    <path d="M8 18Q90 62 160 40L154 22L194 32L170 66L165 53Q85 78 8 18Z" fill="#ffdc5e" stroke="#5b3d00" stroke-width="4" stroke-linejoin="round"/>
  </svg>
`

const earth = (x: number, y: number, r: number) => `
  <g transform="translate(${x} ${y}) scale(${r / 20})">
    <circle r="20" fill="#3d8fe0"/>
    <path d="M-14 -8Q-8 -17 0 -13T4 -3T-6 4T-14 -8ZM5 4Q14 0 15 7T6 15T5 4Z" fill="#58b368"/>
    <path d="M0 -20A20 20 0 0 1 0 20Z" fill="#0a1740" opacity="0.6"/>
  </g>`

const smallSun = (x: number, y: number) =>
  `<g transform="translate(${x} ${y}) scale(0.34)">${sunShape}</g>`

/** 最後一題的兩張圖 */
export const sunRunsSvg = `
  <svg viewBox="0 0 140 100" aria-hidden="true">
    <rect width="140" height="100" rx="10" fill="#16265c"/>
    ${earth(70, 54, 16)}
    <path d="M26 46A46 36 0 0 1 112 42" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-dasharray="9 9"/>
    <path d="M121 36L114 58L100 41Z" fill="#fff"/>
    ${smallSun(24, 64)}
  </svg>
`

export const earthTurnsSvg = `
  <svg viewBox="0 0 140 100" aria-hidden="true">
    <rect width="140" height="100" rx="10" fill="#16265c"/>
    ${smallSun(24, 50)}
    ${earth(90, 46, 27)}
    <path d="M54 62Q82 98 118 74" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>
    <path d="M131 62L122 84L109 67Z" fill="#fff"/>
  </svg>
`
