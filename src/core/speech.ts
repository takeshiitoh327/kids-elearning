/** 瀏覽器內建語音。沒有中文語音時 onAvailable 會收到 false，畫面就把按鈕藏起來。 */

interface VoiceLike {
  lang: string
}

/** 優先選台灣中文，其次是其他國語；粵語發音不同，不用 */
export function pickVoice<T extends VoiceLike>(voices: readonly T[]): T | undefined {
  const lang = (voice: T) => voice.lang.toLowerCase().replaceAll('_', '-')
  return (
    voices.find((voice) => /^(zh|cmn)(-hant)?-tw/.test(lang(voice))) ??
    voices.find((voice) => /^(zh|cmn)/.test(lang(voice)) && !/-(hk|mo)|yue/.test(lang(voice)))
  )
}

export function createSpeaker(onAvailable: (available: boolean) => void): {
  speak: (text: string) => void
  stop: () => void
} {
  const synth = 'speechSynthesis' in window ? window.speechSynthesis : undefined
  if (!synth) {
    onAvailable(false)
    return { speak() {}, stop() {} }
  }
  let voice: SpeechSynthesisVoice | undefined
  const refresh = () => {
    voice = pickVoice(synth.getVoices())
    onAvailable(voice !== undefined)
  }
  refresh()
  // 很多瀏覽器的語音清單是晚一點才載入；舊版 Safari 沒有這個事件，所以再補查一次
  synth.addEventListener?.('voiceschanged', refresh)
  setTimeout(refresh, 1000)

  return {
    speak(text) {
      if (!voice) return
      synth.cancel()
      const utterance = new SpeechSynthesisUtterance(text)
      utterance.voice = voice
      utterance.lang = voice.lang.replace('_', '-')
      // 慢一點，低年級比較聽得清楚
      utterance.rate = 0.85
      synth.speak(utterance)
    },
    stop() {
      synth.cancel()
    },
  }
}
