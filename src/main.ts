import './ui/base.css'
import { supportsWebGL2 } from './core/webgl'
import { showMessage } from './ui/message'

const app = document.querySelector<HTMLElement>('#app')!

async function start(): Promise<void> {
  if (!supportsWebGL2()) {
    showMessage(
      app,
      '這台裝置畫不出地球',
      '請大人幫忙：更新瀏覽器，或換一台比較新的手機、平板試試看。（需要支援 WebGL2）',
    )
    return
  }
  try {
    // 確定能畫才下載 3D 程式
    const { startDayNight } = await import('./units/science/day-night')
    await startDayNight(app)
  } catch (error) {
    console.error(error)
    showMessage(app, '地球沒有載入成功', '請確認網路，再重新整理一次。')
  }
}

void start()
