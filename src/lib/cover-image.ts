/**
 * 封面图的响应式变体 props。
 *
 * cover 是相对 public/posts/ 的路径（如 "cover/xxx.png"），
 * optimize-images.mjs 在构建前为每张封面生成 xxx-480.webp / xxx-800.webp。
 * 静态导出下 next/image 不生成 srcSet，所以卡片里用原生 <img> + 这里的 srcSet。
 */
export function coverImageProps(cover: string) {
  const base = cover.replace(/\.[^.]+$/, '');
  return {
    src: `/posts/${base}-800.webp`,
    srcSet: `/posts/${base}-480.webp 480w, /posts/${base}-800.webp 800w`,
  };
}
