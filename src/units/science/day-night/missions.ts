/** 三個任務的內容和判斷，純函式。 */

export interface Mission {
  text: string
  success: string
  /** 第二層提示：講台灣和太陽的關係 */
  relation: string
  /** 通過的台灣時間範圍（小時） */
  from: number
  to: number
}

export const MISSIONS: readonly Mission[] = [
  {
    text: '讓台灣變成中午',
    success: '台灣正對著太陽！',
    relation: '讓台灣面對太陽',
    from: 11,
    to: 13,
  },
  {
    text: '讓台灣天黑',
    success: '台灣轉到背光的那邊了！',
    relation: '讓台灣背對太陽',
    from: 19,
    to: 23,
  },
  {
    text: '讓台灣天亮',
    success: '台灣又轉向太陽了！',
    relation: '從暗的轉到亮的',
    from: 5.5,
    to: 7,
  },
]

export const QUESTION = '是太陽在跑，還是地球在轉？'
export const ANSWER_SUN = '太陽在跑'
export const ANSWER_EARTH = '地球在轉'
export const WATCH_AGAIN = '再看一次地球怎麼轉'
export const SAY_IT = '答對了！跟我說：'
export const CONCLUSION = '是地球在轉！'
export const FREE_PLAY = '你可以自己轉轉看'

/** 提示有三層：方向、和太陽的關係、畫箭頭。0 是還沒給提示 */
export type HintLevel = 0 | 1 | 2 | 3

/** 轉過頭這麼多小時以內，才叫小孩往回轉；不然都順著地球真正的方向轉 */
const OVERSHOOT_HOURS = 6
/** 離目標這麼近，就說「再轉一點點」 */
const NEAR_HOURS = 1.5

const hoursForward = (from: number, to: number) => (((to - from) % 24) + 24) % 24

export function isInRange(mission: Mission, hour: number): boolean {
  return hour >= mission.from && hour <= mission.to
}

/** 要往哪邊轉、還差幾小時。右邊就是時間往前走。 */
export function wayTo(mission: Mission, hour: number): { toRight: boolean; hours: number } {
  const ahead = hoursForward(hour, mission.from)
  const past = hoursForward(mission.to, hour)
  const toRight = !(past <= OVERSHOOT_HOURS && past < ahead)
  return { toRight, hours: toRight ? ahead : past }
}

export function isNear(mission: Mission, hour: number): boolean {
  return !isInRange(mission, hour) && wayTo(mission, hour).hours <= NEAR_HOURS
}

/** 到了範圍內回傳空字串，等小孩放手就會通過 */
export function hintText(mission: Mission, level: HintLevel, hour: number): string {
  if (level === 0 || isInRange(mission, hour)) return ''
  if (level === 2) return mission.relation
  if (level === 3) return '照著箭頭轉'
  if (isNear(mission, hour)) return '再轉一點點'
  return wayTo(mission, hour).toRight ? '往右轉一點' : '往左轉一點'
}
