# kids-elearning

給國小低年級的互動學習網站。第一單元「白天和晚上」：是地球自己在轉，所以有白天和晚上。

網址：https://takeshiitoh327.github.io/kids-elearning/ （加上 `?fps` 會顯示每秒格數）

## 開發

需要 Node.js 22.12 以上。

```
npm install
npm run dev      # 開發
npm test         # 單元測試
npm run build    # 型別檢查 + 建置到 dist/
```

合併到 `main` 後，GitHub Actions 會自動部署到 GitHub Pages。
規格見 [CLAUDE.md](CLAUDE.md)，素材來源見 [CREDITS.md](CREDITS.md)。
