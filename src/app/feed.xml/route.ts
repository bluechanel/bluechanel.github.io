export const dynamic = 'force-static';

import { getSortedPostsData } from '@/lib/posts';
import { getSortedNotesData } from '@/lib/notes';
import { SITE_URL, SITE_NAME, absoluteUrl } from '@/lib/site';

/** RSS 2.0 feed：文章 + 读书笔记，按日期倒序，构建时静态生成到 /feed.xml */

function escapeXml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

interface FeedItem {
  title: string;
  link: string;
  description: string;
  date: Date;
  categories: string[];
}

export async function GET() {
  const posts = getSortedPostsData();
  const notes = getSortedNotesData();

  const items: FeedItem[] = [
    ...posts.map((post) => ({
      title: post.title,
      link: absoluteUrl(`/posts/${post.id}`),
      description: post.description ?? '',
      date: new Date(post.date),
      categories: post.tags ?? [],
    })),
    ...notes.map((note) => ({
      title: `《${note.bookName}》读书笔记`,
      link: absoluteUrl(`/books/${note.id}`),
      description: `《${note.bookName}》${note.author}的读书笔记`,
      date: new Date(note.date),
      categories: note.tags ?? [],
    })),
  ]
    .sort((a, b) => b.date.getTime() - a.date.getTime())
    .slice(0, 50);

  const lastBuildDate = items.length ? items[0].date : new Date();

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escapeXml(SITE_NAME)} | AI/LLM developer blog</title>
    <link>${SITE_URL}</link>
    <description>一个专注于人工智能、大型语言模型开发和前沿技术见解的技术博客。</description>
    <language>zh-CN</language>
    <lastBuildDate>${lastBuildDate.toUTCString()}</lastBuildDate>
    <atom:link href="${absoluteUrl('/feed.xml')}" rel="self" type="application/rss+xml" />
${items
  .map(
    (item) => `    <item>
      <title>${escapeXml(item.title)}</title>
      <link>${escapeXml(item.link)}</link>
      <guid isPermaLink="true">${escapeXml(item.link)}</guid>
      <description>${escapeXml(item.description)}</description>
      <pubDate>${item.date.toUTCString()}</pubDate>
${item.categories.map((tag) => `      <category>${escapeXml(tag)}</category>`).join('\n')}
    </item>`,
  )
  .join('\n')}
  </channel>
</rss>
`;

  return new Response(xml, {
    headers: { 'content-type': 'application/rss+xml; charset=utf-8' },
  });
}
