import type { Metadata } from 'next';

/**
 * 站点级常量与 URL 工具。
 * 域名此前硬编码散落在 sitemap / robots / llms.txt / layout / 两个详情页里，统一收敛到这里。
 *
 * 注意：GitHub Pages 自定义域名（CNAME）是 www.wileyzhang.com，
 * 裸域 wileyzhang.com 会重定向到 www，所以 canonical / sitemap / OG
 * 里写的站点地址必须是 www，否则每个 URL 都多一跳重定向且与实际主机不一致。
 */
export const SITE_URL = 'https://www.wileyzhang.com';
export const SITE_NAME = 'Wiley Blog';
export const DEFAULT_OG_IMAGE = `${SITE_URL}/cover.jpg`;

/** 把站内路径拼成绝对 URL（Agent 消费的 Markdown 版本要求全绝对链接） */
export function absoluteUrl(p: string): string {
  return `${SITE_URL}${p.startsWith('/') ? '' : '/'}${p}`;
}

interface PageMetadataOptions {
  title: string;
  description: string;
  /** 站内路径，如 '/posts'、'/posts/xxx'；canonical 与 og:url 都指向它 */
  path: string;
  /** OG 图，站内路径或绝对 URL；默认用站点通用封面 */
  image?: string;
  type?: 'website' | 'article';
  /** 额外的 alternates.types，如文章的 text/markdown 版本 */
  alternateTypes?: Record<string, string>;
}

/**
 * 每页自己的 canonical + OG + Twitter 卡片。
 * 不要在 layout 里写 canonical / og:url：子页面会继承，
 * 导致 /about、/books 等页面的 canonical 指向首页。
 */
export function pageMetadata({
  title,
  description,
  path,
  image,
  type = 'website',
  alternateTypes,
}: PageMetadataOptions): Metadata {
  const url = absoluteUrl(path);
  const ogImage = image
    ? image.startsWith('http')
      ? image
      : absoluteUrl(image)
    : DEFAULT_OG_IMAGE;
  return {
    title,
    description,
    alternates: {
      canonical: url,
      ...(alternateTypes ? { types: alternateTypes } : {}),
    },
    openGraph: {
      title,
      description,
      url,
      siteName: SITE_NAME,
      locale: 'zh_CN',
      type,
      images: [{ url: ogImage, alt: title }],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [ogImage],
    },
  };
}
