/**
 * 注音字典。以「詞」為單位，破音字才不會標錯；每個字的注音用空白隔開。
 * 修改後請跑 npm test，會檢查字數和格式，也會檢查畫面文字有沒有漏標。
 */
const WORDS: Readonly<Record<string, string>> = {
  // 地點與天體
  台灣: 'ㄊㄞˊ ㄨㄢ',
  地球: 'ㄉㄧˋ ㄑㄧㄡˊ',
  太陽: 'ㄊㄞˋ ㄧㄤˊ',
  窗外: 'ㄔㄨㄤ ㄨㄞˋ',
  // 時間
  半夜: 'ㄅㄢˋ ㄧㄝˋ',
  早上: 'ㄗㄠˇ ㄕㄤˋ',
  中午: 'ㄓㄨㄥ ㄨˇ',
  下午: 'ㄒㄧㄚˋ ㄨˇ',
  晚上: 'ㄨㄢˇ ㄕㄤˋ',
  點: 'ㄉㄧㄢˇ',
  半: 'ㄅㄢˋ',
  // 「轉」是破音字：繞圈是四聲，改變方向是三聲
  地球在轉: 'ㄉㄧˋ ㄑㄧㄡˊ ㄗㄞˋ ㄓㄨㄢˋ',
  地球怎麼轉: 'ㄉㄧˋ ㄑㄧㄡˊ ㄗㄣˇ ㄇㄜ˙ ㄓㄨㄢˋ',
  轉轉看: 'ㄓㄨㄢˋ ㄓㄨㄢˋ ㄎㄢˋ',
  往右轉: 'ㄨㄤˇ ㄧㄡˋ ㄓㄨㄢˇ',
  往左轉: 'ㄨㄤˇ ㄗㄨㄛˇ ㄓㄨㄢˇ',
  轉到: 'ㄓㄨㄢˇ ㄉㄠˋ',
  轉向: 'ㄓㄨㄢˇ ㄒㄧㄤˋ',
  轉: 'ㄓㄨㄢˇ',
  // 任務
  讓: 'ㄖㄤˋ',
  變成: 'ㄅㄧㄢˋ ㄔㄥˊ',
  天黑: 'ㄊㄧㄢ ㄏㄟ',
  天亮: 'ㄊㄧㄢ ㄌㄧㄤˋ',
  正對著: 'ㄓㄥˋ ㄉㄨㄟˋ ㄓㄜ˙',
  面對: 'ㄇㄧㄢˋ ㄉㄨㄟˋ',
  背對: 'ㄅㄟˋ ㄉㄨㄟˋ',
  背光: 'ㄅㄟˋ ㄍㄨㄤ',
  那邊: 'ㄋㄚˋ ㄅㄧㄢ',
  一點點: 'ㄧ ㄉㄧㄢˇ ㄉㄧㄢˇ',
  一點: 'ㄧ ㄉㄧㄢˇ',
  箭頭: 'ㄐㄧㄢˋ ㄊㄡˊ',
  照著: 'ㄓㄠˋ ㄓㄜ˙',
  從: 'ㄘㄨㄥˊ',
  暗: 'ㄢˋ',
  亮: 'ㄌㄧㄤˋ',
  再: 'ㄗㄞˋ',
  又: 'ㄧㄡˋ',
  的: 'ㄉㄜ˙',
  了: 'ㄌㄜ˙',
  // 最後一題
  是: 'ㄕˋ',
  在: 'ㄗㄞˋ',
  跑: 'ㄆㄠˇ',
  還是: 'ㄏㄞˊ ㄕˋ',
  看一次: 'ㄎㄢˋ ㄧ ㄘˋ',
  答對: 'ㄉㄚˊ ㄉㄨㄟˋ',
  跟我說: 'ㄍㄣ ㄨㄛˇ ㄕㄨㄛ',
  你: 'ㄋㄧˇ',
  可以: 'ㄎㄜˇ ㄧˇ',
  自己: 'ㄗˋ ㄐㄧˇ',
  // 按鈕
  重來: 'ㄔㄨㄥˊ ㄌㄞˊ',
  提示: 'ㄊㄧˊ ㄕˋ',
  唸給我聽: 'ㄋㄧㄢˋ ㄍㄟˇ ㄨㄛˇ ㄊㄧㄥ',
  下一題: 'ㄒㄧㄚˋ ㄧ ㄊㄧˊ',
  自己玩: 'ㄗˋ ㄐㄧˇ ㄨㄢˊ',
  再玩: 'ㄗㄞˋ ㄨㄢˊ',
}

const LONGEST = Math.max(...Object.keys(WORDS).map((word) => word.length))

export interface Glyph {
  char: string
  /** 沒有注音的是標點、數字或字典裡沒有的字 */
  zhuyin?: string
}

/** 從左到右找最長的詞，配上注音 */
export function annotate(text: string): Glyph[] {
  const glyphs: Glyph[] = []
  let i = 0
  while (i < text.length) {
    let size = Math.min(LONGEST, text.length - i)
    while (size > 0 && !Object.hasOwn(WORDS, text.slice(i, i + size))) size--
    if (size === 0) {
      glyphs.push({ char: text[i]! })
      i++
      continue
    }
    const readings = WORDS[text.slice(i, i + size)]!.split(' ')
    readings.forEach((zhuyin, k) => glyphs.push({ char: text[i + k]!, zhuyin }))
    i += size
  }
  return glyphs
}

const TONE = /[ˊˇˋ˙]$/

/**
 * 轉成 HTML 的 <ruby>，注音直排在字的右邊（台灣課本的排法）。
 * 標點跟著前一個字，不會自己跑到下一行開頭。只能用在程式裡寫好的文字。
 */
export function rubyHtml(text: string): string {
  let html = ''
  let open = false
  for (const { char, zhuyin } of annotate(text)) {
    const punctuation = /[，。！？：]/.test(char)
    if (!punctuation) {
      if (open) html += '</span>'
      html += '<span class="zi">'
      open = true
    }
    if (!zhuyin) {
      // 一般空白放在 inline-block 的開頭會消失
      html += char === ' ' ? '&nbsp;' : char
      continue
    }
    const tone = TONE.exec(zhuyin)?.[0] ?? ''
    const symbols = [...zhuyin.replace(TONE, '')].map((s) => `<i>${s}</i>`).join('')
    const light = tone === '˙'
    html +=
      `<ruby>${char}<rt aria-hidden="true">` +
      (light ? '<i class="light">˙</i>' : '') +
      `${symbols}${tone && !light ? `<b>${tone}</b>` : ''}</rt></ruby>`
  }
  return open ? `${html}</span>` : html
}

/** 給測試用 */
export const ZHUYIN_WORDS = WORDS
