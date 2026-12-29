export const dynamic = 'force-static';
import type { MetadataRoute } from 'next'
 
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Wiley Blog | AI/LLM developer blog',
    short_name: 'Wiley Blog',
    description: 'wiley blog - AI/LLM developer blog Prompt, FastChat, Vllm, Docker, Langchain, Langgraph, Airflow, RAG, Notion',
    start_url: '/',
    display: 'standalone',
    background_color: '#fff',
    theme_color: '#fff',
    categories: ['AI', 'Blog'],
    lang: "zh",
    // favicon-32 / apple-touch-icon 由 optimize-images.mjs 构建前从 favicon.png 生成
    icons: [
      {
        src: '/favicon-32.png',
        sizes: '32x32',
        type: 'image/png',
      },
      {
        src: '/apple-touch-icon.png',
        sizes: '180x180',
        type: 'image/png',
      },
      {
        src: '/favicon.png',
        sizes: '250x250',
        type: 'image/png',
      },
    ],
  }
}