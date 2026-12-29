// 构建前生成图片的 WebP 变体。
//
// 站点是静态导出（next.config.ts 里 images.unoptimized = true），
// next/image 不会做任何压缩或多尺寸生成，浏览器会直接下载原图：
// 首页 3 张封面 PNG 合计约 5 MB，头像 362 KB 却只显示 128px。
// 这里在 dev/build 前用 sharp 预生成小尺寸变体，页面用 srcSet 引用；
// 生成物已 gitignore，不进仓库，CI 构建时自动重新生成。
import { readdir, stat } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const root = process.cwd();
const COVER_WIDTHS = [480, 800];
const GENERATED = /-(480|800)\.webp$/i;
const SOURCE = /\.(png|jpe?g|webp)$/i;

async function isStale(src, out) {
  try {
    const [srcStat, outStat] = await Promise.all([stat(src), stat(out)]);
    return outStat.mtimeMs < srcStat.mtimeMs;
  } catch {
    return true;
  }
}

async function variant(src, out, width) {
  if (!(await isStale(src, out))) return false;
  await sharp(src)
    .resize({ width, withoutEnlargement: true })
    .webp({ quality: 75 })
    .toFile(out);
  return true;
}

let generated = 0;

// 文章封面：public/posts/cover/<name>.<ext> -> <name>-480.webp / <name>-800.webp
const coverDir = path.join(root, 'public', 'posts', 'cover');
for (const file of await readdir(coverDir)) {
  if (!SOURCE.test(file) || GENERATED.test(file)) continue;
  const base = file.replace(/\.[^.]+$/, '');
  for (const width of COVER_WIDTHS) {
    const done = await variant(
      path.join(coverDir, file),
      path.join(coverDir, `${base}-${width}.webp`),
      width,
    );
    if (done) generated += 1;
  }
}

// 头像：1024px 原图只显示 128px（首页）/ 192px（关于页），384px 足够 2 倍屏
if (
  await variant(
    path.join(root, 'public', 'avatar.png'),
    path.join(root, 'public', 'avatar-384.webp'),
    384,
  )
) {
  generated += 1;
}

// favicon：250px 原图 54 KB，每页都加载；生成 32px 浏览器图标 + 180px Apple touch icon
for (const [out, width] of [
  ['favicon-32.png', 32],
  ['apple-touch-icon.png', 180],
]) {
  const src = path.join(root, 'public', 'favicon.png');
  const dest = path.join(root, 'public', out);
  if (await isStale(src, dest)) {
    await sharp(src).resize({ width, height: width }).png({ palette: true, quality: 90 }).toFile(dest);
    generated += 1;
  }
}

console.log(`optimize-images: ${generated} variant(s) generated`);
