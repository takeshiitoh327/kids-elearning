import { formatHour } from '../../../core/clock'
import { rubyHtml } from '../../../core/zhuyin'
import { setRuby } from '../../../ui/ruby'
import { skyAt, type Rgb } from './sky'

const HORIZON_Y = 78
const STARS: ReadonlyArray<readonly [number, number, number]> = [
  [14, 16, 2.6],
  [34, 42, 1.8],
  [48, 12, 1.8],
  [66, 30, 2.6],
  [86, 14, 2],
  [100, 46, 1.8],
  [112, 22, 2.8],
  [134, 36, 2],
  [138, 11, 1.8],
  [18, 58, 1.8],
  [82, 54, 1.8],
]

const star = ([x, y, r]: readonly [number, number, number]) =>
  `<path transform="translate(${x} ${y}) scale(${r})" d="M0 -2L.5 -.5L2 0L.5 .5L0 2L-.5 .5L-2 0L-.5 -.5Z"/>`

const css = ([r, g, b]: Rgb) => `rgb(${r} ${g} ${b})`

/** 「台灣的窗外」小視窗。面向南方，所以太陽從左邊（東）升起、右邊（西）落下。 */
export function createWindowView(container: HTMLElement): { update: (hour: number) => void } {
  container.innerHTML = `
    <p class="window-title">${rubyHtml('台灣的窗外')}</p>
    <svg class="window-sky" viewBox="0 0 150 100" role="img">
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="0.8">
          <stop class="sky-top" offset="0"/>
          <stop class="sky-horizon" offset="1"/>
        </linearGradient>
      </defs>
      <rect width="150" height="100" fill="url(#sky)"/>
      <g class="sky-sun">
        <circle r="15" fill="#ffe9a0" opacity="0.5"/>
        <circle r="10.5" fill="#ffc61a"/>
      </g>
      <path d="M0 80Q28 62 62 78T150 72V100H0Z" fill="#3f8f5a"/>
      <path d="M0 90Q50 78 150 90V100H0Z" fill="#2f7448"/>
      <g transform="translate(56 66)">
        <rect y="8" width="28" height="20" fill="#f3e3c8"/>
        <path d="M-4 9L14 -4L32 9Z" fill="#b5473c"/>
        <rect class="house-light" x="5" y="13" width="7" height="7"/>
        <rect class="house-light" x="16" y="13" width="7" height="7"/>
      </g>
      <rect class="sky-shade" width="150" height="100" fill="#0a1030"/>
      <g class="sky-stars" fill="#fff6c9">${STARS.map(star).join('')}</g>
      <g class="house-glow" transform="translate(56 66)" fill="#ffd95a">
        <rect x="5" y="13" width="7" height="7"/>
        <rect x="16" y="13" width="7" height="7"/>
      </g>
      <path d="M75 0V100M0 50H150" stroke="#fff" stroke-width="2" opacity="0.55"/>
    </svg>
    <p class="window-time"></p>
  `
  const find = <T extends Element>(selector: string) => container.querySelector<T>(selector)!
  const svg = find<SVGElement>('.window-sky')
  const top = find<SVGElement>('.sky-top')
  const horizon = find<SVGElement>('.sky-horizon')
  const stars = find<SVGElement>('.sky-stars')
  const sun = find<SVGElement>('.sky-sun')
  const shade = find<SVGElement>('.sky-shade')
  const glow = find<SVGElement>('.house-glow')
  const time = find<HTMLElement>('.window-time')

  return {
    update(hour) {
      const sky = skyAt(hour)
      top.setAttribute('stop-color', css(sky.top))
      horizon.setAttribute('stop-color', css(sky.horizon))
      stars.setAttribute('opacity', String(sky.stars))
      // 晚上山和房子變暗、屋裡開燈
      shade.setAttribute('opacity', String(sky.stars * 0.5))
      glow.setAttribute('opacity', String(sky.stars))
      const x = 15 + sky.sunProgress * 120
      const y = HORIZON_Y - sky.sunAltitude * 58
      sun.setAttribute('transform', `translate(${x} ${y})`)
      sun.setAttribute('visibility', sky.sunAltitude > -0.3 ? 'visible' : 'hidden')

      setRuby(time, formatHour(hour))
      svg.setAttribute('aria-label', `台灣現在的天空：${sky.phase}`)
    },
  }
}
