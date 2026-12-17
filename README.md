# hinsteny.github.io

纯静态个人主页与博客（HTML/CSS/JS），由 GitHub Pages 直接发布，无构建链与运行时依赖。

## 页面

- `index.html`：首页
- `blog/index.html`：博客列表
- `blog/first-post.html`：首篇文章
- `about/index.html`：关于页
- `styles.css`：共享样式
- `main.js`：共享脚本（年份）
- `scripts/check.mjs`：无依赖静态检查脚本
- `tests/site.test.mjs`：Node 内置测试运行器的页面与链接测试

## 本地检查

```sh
node scripts/check.mjs
node --check main.js
node --test
```

## 工作流

- `.github/workflows/site-ci.yml`：push/PR 到 main 及手动触发时执行静态检查与页面测试
- `.github/workflows/pages.yml`：push 到 main 及手动触发时打包静态文件（首页、博客、关于页及共享资源）并发布到 GitHub Pages
