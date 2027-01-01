# 素材來源與授權

## 圖片與地圖資料

### 地球貼圖：`public/textures/earth-blue-marble-2048.jpg`

- 內容：NASA Blue Marble: Next Generation（2004 年 5 月，含地形與海底地形），2048 x 1024，未修改
- 作者：NASA Earth Observatory（Reto Stöckli 等人）
- 取得方式：NASA 官方 npm 套件 [`@nasaworldwind/worldwind`](https://www.npmjs.com/package/@nasaworldwind/worldwind) 0.11.1 內的
  `build/dist/images/BMNG_world.topo.bathy.200405.3.2048x1024.jpg`（套件授權 Apache-2.0）
- 使用規定：NASA 的影像在美國一般不受著作權保護，使用時請註明來源為 NASA，且不可暗示 NASA 為本網站背書
  （[NASA 影像使用說明](https://www.nasa.gov/nasa-brand-center/images-and-media/)）

### 台灣圖示：`src/units/science/day-night/pictures.ts`

- 內容：台灣本島輪廓，由 Natural Earth 1:10m 陸地資料簡化成 SVG。只用來當圖示，不是精確地圖，也沒有畫出離島
- 取得方式：npm 套件 [`world-atlas`](https://www.npmjs.com/package/world-atlas) 2.0.2 的 `land-10m.json`（套件授權 ISC）
- 使用規定：[Natural Earth](https://www.naturalearthdata.com/about/terms-of-use/) 為公眾領域（public domain）

### 太陽、月亮、窗外風景、按鈕與網站圖示

- 本專案自行繪製

## 程式套件

| 套件 | 用途 | 授權 |
| --- | --- | --- |
| [Three.js](https://threejs.org/) | 畫 3D 地球 | MIT |
| [Vite](https://vite.dev/) | 開發與建置 | MIT |
| [TypeScript](https://www.typescriptlang.org/) | 型別檢查 | Apache-2.0 |
| [Vitest](https://vitest.dev/) | 單元測試 | MIT |
| [@types/three](https://www.npmjs.com/package/@types/three) | Three.js 的型別 | MIT |
