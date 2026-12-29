import { MetadataRoute } from 'next';
import { getSortedPostsData } from '@/lib/posts';
import { getSortedNotesData } from '@/lib/notes';
import { SITE_URL as baseUrl } from '@/lib/site';

export const dynamic = 'force-static';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {

  // 获取所有博客文章
  const posts = await getSortedPostsData();

  // 为每篇文章创建一个 sitemap 条目
  const postUrls = posts.map(post => ({
    url: `${baseUrl}/posts/${post.id}`,
    lastModified: new Date(post.updateDate),
    changeFrequency: 'weekly' as const, // 或者 'daily', 'monthly', 'yearly', 'always', 'never'
    priority: 0.8,
  }));

  // 读书笔记
  const notes = await getSortedNotesData();
  const noteUrls = notes.map(note => ({
    url: `${baseUrl}/books/${note.id}`,
    lastModified: new Date(note.updateDate),
    changeFrequency: 'monthly' as const,
    priority: 0.6,
  }));
  
  // 静态页面的 URL。lastModified 不要写 new Date()：每次构建都会刷新，
  // 对搜索引擎等于谎报更新时间；首页/文章列表用最新文章的更新时间，其余不写。
  const latestPostDate = posts.length
    ? new Date(Math.max(...posts.map(post => new Date(post.updateDate).getTime())))
    : undefined;
  const staticUrls: MetadataRoute.Sitemap = [
    {
      url: baseUrl,
      lastModified: latestPostDate,
      changeFrequency: 'weekly',
      priority: 1,
    },
    {
      url: `${baseUrl}/posts`,
      lastModified: latestPostDate,
      changeFrequency: 'weekly',
      priority: 0.9,
    },
    {
      url: `${baseUrl}/books`,
      changeFrequency: 'monthly',
      priority: 0.5,
    },
    {
      url: `${baseUrl}/films`,
      changeFrequency: 'monthly',
      priority: 0.5,
    },
    {
      url: `${baseUrl}/gallary`,
      changeFrequency: 'monthly',
      priority: 0.5,
    },
    {
      url: `${baseUrl}/about`,
      changeFrequency: 'yearly',
      priority: 0.5,
    },
  ];

  // 合并静态页面、读书笔记和动态生成的文章页面
  return [
    ...staticUrls,
    ...noteUrls,
    ...postUrls
  ];
}