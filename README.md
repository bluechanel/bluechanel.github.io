# Wiley Blog

个人博客，线上地址 https://www.wileyzhang.com（GitHub Pages 自定义域名为 www，裸域会重定向到 www；代码里写站点地址时统一用 `src/lib/site.ts` 的 `SITE_URL`）。

技术栈：Next.js 16（静态导出）+ TypeScript + Tailwind CSS + Markdoc，包管理 pnpm。

## 本地开发

```bash
pnpm install
pnpm dev     # 先跑 optimize-images.mjs 生成图片变体，再起 dev server
pnpm build   # 静态导出到 out/，含图片变体生成与 Markdown 版拍平
```

## 部署

push 到 `main` 后 GitHub Actions（`.github/workflows/deploy.yml`）构建并部署到 GitHub Pages。

## 内容与同步

- 文章在 `content/posts/`，读书笔记在 `content/notes/`，封面/正文图在 `public/posts/`。
- 每篇文章/笔记同时生成 Markdown 版（`/posts/<slug>.md`）与 `/llms.txt` 索引，面向 Agent 消费；RSS 在 `/feed.xml`。

## 图片

静态导出下 `next/image` 不做压缩，靠根目录 `optimize-images.mjs` 在 dev/build 前用 sharp 预生成 WebP 变体（封面 480/800、头像、favicon 多尺寸），生成物已 gitignore，CI 构建时重新生成。
