# hinsteny.github.io

纯静态个人主页（HTML/CSS/JS），由 GitHub Pages 直接发布，无构建链与运行时依赖。

## 文件

- `index.html`：首页
- `styles.css`：样式
- `main.js`：页面脚本
- `scripts/check.mjs`：无依赖静态检查脚本

## 本地检查

```sh
node scripts/check.mjs
node --check main.js
```

## 工作流

- `.github/workflows/site-ci.yml`：push/PR 到 main 及手动触发时执行静态检查
- `.github/workflows/pages.yml`：push 到 main 及手动触发时打包静态文件并发布到 GitHub Pages
