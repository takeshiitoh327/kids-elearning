import { describe, expect, it } from 'vitest'
import { pickVoice } from './speech'

const pick = (...langs: string[]) => pickVoice(langs.map((lang) => ({ lang })))?.lang

describe('pickVoice', () => {
  it('優先選台灣中文', () => {
    expect(pick('en-US', 'zh-CN', 'zh-TW')).toBe('zh-TW')
    expect(pick('zh-CN', 'zh_TW')).toBe('zh_TW')
    expect(pick('zh-CN', 'zh-Hant-TW')).toBe('zh-Hant-TW')
  })
  it('沒有台灣中文時用其他國語，不用粵語', () => {
    expect(pick('zh-HK', 'zh-CN')).toBe('zh-CN')
    expect(pick('zh-HK', 'yue-HK', 'en-US')).toBeUndefined()
  })
})
