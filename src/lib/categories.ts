// Top-level category registry: Korean label <-> URL-safe English slug <-> accent color.
// English slugs avoid "&" / "*" encoding edge cases found in the original Tistory
// category names ("득이 되는 지식&상식", "감동*신기한 이야기" 등).

export interface CategoryDef {
  label: string;
  slug: string;
  color: string; // CSS var name, e.g. 'cat-health'
}

export const CATEGORIES: CategoryDef[] = [
  { label: '생각하는 시사', slug: 'issues', color: 'cat-issues' },
  { label: '득이 되는 지식&상식', slug: 'knowledge', color: 'cat-knowledge' },
  { label: '건강 이야기', slug: 'health', color: 'cat-health' },
  { label: '음악 이야기', slug: 'music', color: 'cat-music' },
  { label: '감동*신기한 이야기', slug: 'story', color: 'cat-story' },
  { label: '이슈&사고&뉴스', slug: 'news', color: 'cat-news' },
  { label: '로또 이야기', slug: 'lotto', color: 'cat-lotto' },
];

const ETC: CategoryDef = { label: '미분류', slug: 'etc', color: 'cat-etc' };

const BY_LABEL = new Map(CATEGORIES.map(c => [c.label, c]));
const BY_SLUG = new Map(CATEGORIES.map(c => [c.slug, c]));

export function topCategory(category?: string): string {
  return category?.split('/')[0]?.trim() || '';
}

export function subCategory(category?: string): string {
  return category?.split('/')[1]?.trim() || '';
}

export function categoryDef(topLabel: string): CategoryDef {
  return BY_LABEL.get(topLabel) ?? ETC;
}

export function categoryBySlug(slug: string): CategoryDef | undefined {
  if (slug === ETC.slug) return ETC;
  return BY_SLUG.get(slug);
}

export function categoryHref(category?: string): string {
  const top = topCategory(category);
  return `/category/${categoryDef(top).slug}`;
}

export const ALL_CATEGORIES = [...CATEGORIES, ETC];
