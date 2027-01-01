import { loadProgress, saveProgress } from '../../../core/progress'
import { createSpeaker } from '../../../core/speech'
import { START_HOUR } from '../../../core/time'
import { rubyHtml } from '../../../core/zhuyin'
import { setRuby } from '../../../ui/ruby'
import {
  ANSWER_EARTH,
  ANSWER_SUN,
  CONCLUSION,
  FREE_PLAY,
  hintText,
  isInRange,
  isNear,
  MISSIONS,
  QUESTION,
  SAY_IT,
  WATCH_AGAIN,
  wayTo,
  type HintLevel,
} from './missions'
import { earthTurnsSvg, sunRunsSvg } from './pictures'

const UNIT = 'day-night'
/** 放手後停在範圍內這麼久才算通過，避免滑過就過關 */
const STAY_MS = 1000

/** 進度：0 到 2 是任務，3 是最後一題，4 是自由玩 */
const QUESTION_STEP = MISSIONS.length
const FREE_STEP = QUESTION_STEP + 1

/** 帶著小孩一步一步玩：任務、提示、最後一題、自由玩。 */
export function createGuide(
  stage: HTMLElement,
  globe: {
    getHour: () => number
    /** 小孩的手指還按著，或地球還在自己轉 */
    isMoving: () => boolean
    turnTo: (hour: number) => void
    /** 轉完整的一圈，轉的時候不能拖 */
    spinOnce: () => Promise<void>
  },
) {
  const find = <T extends HTMLElement>(selector: string) => stage.querySelector<T>(selector)!
  const title = find('.task-text')
  const hint = find('.task-hint')
  const listenButton = find('.listen')
  const hintButton = find('.hint')
  const againButton = find('.again')
  const nextButton = find('.next')
  const arrow = find('.arrow')
  const quiz = find('.quiz')

  let step = Math.min(loadProgress(UNIT), FREE_STEP)
  let passed = false
  let watching = false
  let hintLevel: HintLevel = 0
  let stayTimer: ReturnType<typeof setTimeout> | undefined
  /** 「唸給我聽」要唸的話 */
  let spoken = ''

  const speaker = createSpeaker((available) => {
    for (const button of stage.querySelectorAll<HTMLElement>('.listen, .quiz-listen')) {
      button.hidden = !available
    }
  })
  const mission = () => (passed || watching ? undefined : MISSIONS[step])

  /** 依目前狀態更新文字和按鈕。地球每轉一格都會呼叫，內容沒變時不會動到畫面。 */
  const update = () => {
    const current = mission()
    const hour = globe.getHour()
    let text = FREE_PLAY
    if (watching) text = WATCH_AGAIN
    else if (passed) text = MISSIONS[step]!.success
    else if (current) text = current.text
    else if (step === QUESTION_STEP) text = QUESTION

    const hintLine = current ? hintText(current, hintLevel, hour) : ''
    setRuby(title, text)
    setRuby(hint, hintLine)
    spoken = hintLine ? `${text}。${hintLine}` : text

    stage.classList.toggle('is-passed', passed)
    hintButton.hidden = !current
    nextButton.hidden = !passed
    againButton.hidden = step !== FREE_STEP
    const showArrow = current !== undefined && hintLevel === 3 && !isInRange(current, hour)
    arrow.hidden = !showArrow
    if (showArrow) arrow.classList.toggle('to-left', !wayTo(current, hour).toRight)
  }

  const goTo = (next: number) => {
    step = next
    passed = false
    hintLevel = 0
    speaker.stop()
    saveProgress(UNIT, step)
    update()
    if (step === QUESTION_STEP) showQuestion()
    else settle()
  }

  /** 地球停下來時呼叫：在範圍內待滿一秒就通過，差一點點就主動給提示 */
  const settle = () => {
    clearTimeout(stayTimer)
    const current = mission()
    if (!current || globe.isMoving()) return
    if (isInRange(current, globe.getHour())) {
      stayTimer = setTimeout(() => {
        passed = true
        update()
      }, STAY_MS)
    } else if (hintLevel === 0 && isNear(current, globe.getHour())) {
      hintLevel = 1
      update()
    }
  }

  const openQuiz = (html: string, text: string) => {
    quiz.innerHTML = `<div class="quiz-box">${html}</div>`
    const listen = document.createElement('button')
    listen.type = 'button'
    listen.className = 'button quiz-listen'
    listen.innerHTML = listenButton.innerHTML
    listen.hidden = listenButton.hidden
    listen.addEventListener('click', () => speaker.speak(text))
    quiz.querySelector('.quiz-text')!.after(listen)
    quiz.hidden = false
  }
  const closeQuiz = () => {
    speaker.stop()
    quiz.hidden = true
    quiz.replaceChildren()
  }

  const showQuestion = () => {
    // 放不進一行時，從逗號斷開
    const question = QUESTION.split(/(?<=，)/)
      .map((clause) => `<span class="clause">${rubyHtml(clause)}</span>`)
      .join('')
    openQuiz(
      `<p class="quiz-text">${question}</p>
      <div class="quiz-choices">
        <button class="choice choice-sun" type="button">${sunRunsSvg}<span>${rubyHtml(ANSWER_SUN)}</span></button>
        <button class="choice choice-earth" type="button">${earthTurnsSvg}<span>${rubyHtml(ANSWER_EARTH)}</span></button>
      </div>`,
      QUESTION,
    )
    find('.choice-sun').addEventListener('click', () => void watchAgain())
    find('.choice-earth').addEventListener('click', showConclusion)
  }

  const watchAgain = async () => {
    closeQuiz()
    watching = true
    update()
    await globe.spinOnce()
    watching = false
    update()
    showQuestion()
  }

  const showConclusion = () => {
    speaker.stop()
    saveProgress(UNIT, FREE_STEP)
    openQuiz(
      `<div class="quiz-picture">${earthTurnsSvg}</div>
      <p class="quiz-text">${rubyHtml(SAY_IT)}<strong>${rubyHtml(CONCLUSION)}</strong></p>
      <button class="button button-wide play" type="button"><span>${rubyHtml('自己玩')}</span></button>`,
      SAY_IT + CONCLUSION,
    )
    find('.play').addEventListener('click', () => {
      closeQuiz()
      goTo(FREE_STEP)
    })
  }

  listenButton.addEventListener('click', () => speaker.speak(spoken))
  hintButton.addEventListener('click', () => {
    hintLevel = Math.min(3, hintLevel + 1) as HintLevel
    update()
  })
  nextButton.addEventListener('click', () => goTo(step + 1))
  againButton.addEventListener('click', () => {
    goTo(0)
    globe.turnTo(START_HOUR)
  })

  return {
    update,
    settle,
    /** 又開始動了，重新計時 */
    unsettle: () => clearTimeout(stayTimer),
    start: () => goTo(step),
  }
}
