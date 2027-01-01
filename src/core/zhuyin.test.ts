import { describe, expect, it } from 'vitest'
import * as missions from '../units/science/day-night/missions'
import { formatHour } from './clock'
import { annotate, rubyHtml, ZHUYIN_WORDS } from './zhuyin'

const readings = (text: string) => annotate(text).map(({ zhuyin }) => zhuyin ?? '')

/** 所有會顯示給小孩看的文字 */
const texts = [
  ...missions.MISSIONS.flatMap(({ text, success, relation }) => [text, success, relation]),
  ...Object.values(missions).filter((value) => typeof value === 'string'),
  ...['往右轉一點', '往左轉一點', '再轉一點點', '照著箭頭轉'],
  ...['重來', '提示', '再玩', '下一題', '自己玩', '台灣的窗外'],
  ...Array.from({ length: 48 }, (_, i) => formatHour(i / 2)),
]

describe('注音', () => {
  it('字典每個字都有注音，格式正確', () => {
    for (const [word, zhuyin] of Object.entries(ZHUYIN_WORDS)) {
      const parts = zhuyin.split(' ')
      expect(parts, word).toHaveLength(word.length)
      for (const part of parts) expect(part, word).toMatch(/^[ㄅ-ㄩ]{1,3}[ˊˇˋ˙]?$/)
    }
  })

  it('畫面上的每個國字都有注音，一句不超過 15 個字', () => {
    for (const text of texts) {
      const missing = annotate(text).filter((g) => /[一-鿿]/.test(g.char) && !g.zhuyin)
      expect(missing, text).toEqual([])
      expect(text.replace(/[，。！？：]/g, '').length, text).toBeLessThanOrEqual(15)
    }
  })

  it('破音字「轉」依照用法標音', () => {
    expect(readings('地球在轉').at(-1)).toBe('ㄓㄨㄢˋ')
    expect(readings('往右轉一點')[2]).toBe('ㄓㄨㄢˇ')
  })

  it('標點跟著前一個字', () => {
    expect(rubyHtml('亮！')).toMatch(/<\/ruby>！<\/span>$/)
  })
})
