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
const noindexSlugs = new Set(
  fs.existsSync(postsDir)
    ? fs
        .readdirSync(postsDir)
        .filter((f) => f.endsWith('.md'))
        .map((f) => fs.readFileSync(path.join(postsDir, f), 'utf-8'))
        .filter((raw) => /^noindex:\s*true\s*$/m.test(raw))
        .map((raw) => raw.match(/^slug:\s*"?([^"\n]+)"?\s*$/m)?.[1])
        .filter(Boolean)
    : []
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
    }),
  ],
  output: 'static',
  markdown: {
    rehypePlugins: [rehypeSlug],
  },
});
