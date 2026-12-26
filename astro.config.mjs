// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import rehypeSlug from 'rehype-slug';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// sitemap()의 filter는 astro:content 없이 동작하므로, noindex 글의 slug를
// frontmatter를 직접 읽어 미리 수집해둔다.
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const postsDir = path.join(__dirname, 'src/content/posts');
const postRaws = fs.existsSync(postsDir)
  ? fs
      .readdirSync(postsDir)
      .filter((f) => f.endsWith('.md'))
      .map((f) => fs.readFileSync(path.join(postsDir, f), 'utf-8'))
  : [];
const noindexSlugs = new Set(
  postRaws
    .filter((raw) => /^noindex:\s*true\s*$/m.test(raw))
    .map((raw) => raw.match(/^slug:\s*"?([^"\n]+)"?\s*$/m)?.[1])
    .filter(Boolean)
);

// 사이트맵 lastmod: 글 frontmatter의 updated(있으면) 또는 date를 쓴다.
const frontmatterOf = (raw) => raw.match(/^---\n([\s\S]*?)\n---/)?.[1] ?? '';
const lastmodBySlug = new Map(
  postRaws
    .map((raw) => frontmatterOf(raw))
    .map((front) => [
      front.match(/^slug:\s*"?([^"\n]+?)"?\s*$/m)?.[1],
      front.match(/^updated:\s*"?([^"\n]+?)"?\s*$/m)?.[1]
        ?? front.match(/^date:\s*"?([^"\n]+?)"?\s*$/m)?.[1],
    ])
    .filter(([slug, iso]) => slug && iso && !Number.isNaN(Date.parse(iso)))
);

export default defineConfig({
  site: 'https://mansoo.infoepic.com',
  trailingSlash: 'always',
  integrations: [
    sitemap({
      filter: (page) => {
        // 숫자ID 전용 리다이렉트 스텁([id].astro)은 실콘텐츠 없이
        // /entry/{slug}/로 meta-refresh만 하므로 사이트맵에서 제외
        if (/^https:\/\/mansoo\.infoepic\.com\/\d+\/$/.test(page)) return false;
        const m = page.match(/^https:\/\/mansoo\.infoepic\.com\/entry\/([^/]+)\/$/);
        if (m && noindexSlugs.has(decodeURIComponent(m[1]))) return false;
        return true;
      },
      serialize(item) {
        const m = item.url.match(/^https:\/\/mansoo\.infoepic\.com\/entry\/([^/]+)\/$/);
        const lastmod = m && lastmodBySlug.get(decodeURIComponent(m[1]));
        if (lastmod) item.lastmod = new Date(lastmod).toISOString();
        return item;
      },
    }),
  ],
  output: 'static',
  markdown: {
    rehypePlugins: [rehypeSlug],
  },
});
