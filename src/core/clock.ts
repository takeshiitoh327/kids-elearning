import { wrapHour } from './time'

/** 小孩看得懂的時間，例如「早上 8 點」「下午 3 點半」。四捨五入到半小時。 */
export function formatHour(taiwanHour: number): string {
  const rounded = wrapHour(Math.round(wrapHour(taiwanHour) * 2) / 2)
  const whole = Math.floor(rounded)
  const twelve = whole % 12 === 0 ? 12 : whole % 12
  return `${period(rounded)} ${twelve} 點${rounded === whole ? '' : '半'}`
}

function period(hour: number): string {
  if (hour < 5) return '半夜'
  if (hour < 12) return '早上'
  if (hour < 13) return '中午'
  if (hour < 18) return '下午'
  return '晚上'
}
