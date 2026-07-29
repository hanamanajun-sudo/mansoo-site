import rss from '@astrojs/rss';
import { getCollection } from 'astro:content';

export async function GET(context) {
  const posts = await getCollection('posts');
  const sorted = posts
    .filter(p => p.data.description && p.data.description.length > 5 && !p.data.noindex)
    .sort((a, b) => new Date(b.data.date).getTime() - new Date(a.data.date).getTime());

  return rss({
    title: '행복 정보 연구소',
    description: '일상에 도움이 되는 지식·시사·건강·이야기를 알기 쉽게 정리해 전해드리는 정보 아카이브',
    site: context.site,
    items: sorted.slice(0, 50).map(post => ({
      title: post.data.title,
      description: post.data.description,
      pubDate: new Date(post.data.date),
      link: `/entry/${post.data.slug}/`,
      categories: post.data.tags || [],
    })),
    customData: `<language>ko-kr</language>`,
  });
}
