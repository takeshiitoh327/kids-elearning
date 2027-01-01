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
