import { defineConfig } from 'vite'

export default defineConfig({
  // GitHub Pages 的網址是 /kids-elearning/，所有資源路徑都要以它開頭
  base: '/kids-elearning/',
  build: {
    // 家裡的舊平板也要能跑
    target: 'es2020',
    // Three.js 本身就超過預設的 500 kB，調高門檻避免每次都警告
    chunkSizeWarningLimit: 800,
  },
})
