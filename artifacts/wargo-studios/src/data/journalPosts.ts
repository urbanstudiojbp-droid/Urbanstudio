import { JOURNAL_POSTS_PART_1 } from './journalArticlesPart1';
import { JOURNAL_POSTS_PART_2 } from './journalArticlesPart2';
import type { JournalCategory, JournalPost } from './journalTypes';

export type {
  JournalCategory,
  JournalFaqItem,
  JournalFeaturedImageSuggestion,
  JournalInternalLink,
  JournalPost,
  JournalSourceLink,
} from './journalTypes';

export const JOURNAL_CATEGORIES: Array<'All' | JournalCategory> = [
  'All',
  'Weddings',
  'Pre-Wedding',
  'Candid & Traditional',
  'Maternity & Baby',
  'Fashion',
  'Product',
  'Rentals',
];

export const JOURNAL_POSTS: JournalPost[] = [
  ...JOURNAL_POSTS_PART_1,
  ...JOURNAL_POSTS_PART_2,
].sort((a, b) => a.order - b.order);

/**
 * Returns all Journal articles sorted newest first (falling back to defined order).
 */
export function getLatestJournalPosts(count = 3): JournalPost[] {
  return [...JOURNAL_POSTS]
    .sort((a, b) => {
      const dateDiff = new Date(b.publishDate).getTime() - new Date(a.publishDate).getTime();
      return dateDiff !== 0 ? dateDiff : a.order - b.order;
    })
    .slice(0, count);
}

export function getJournalPostBySlug(slug: string): JournalPost | undefined {
  return JOURNAL_POSTS.find((post) => post.slug === slug);
}

export function getRelatedJournalPosts(post: JournalPost, count = 3): JournalPost[] {
  const bySlug = post.relatedPosts
    .map((slug) => getJournalPostBySlug(slug))
    .filter((item): item is JournalPost => Boolean(item && item.slug !== post.slug));

  if (bySlug.length >= count) return bySlug.slice(0, count);

  const fallback = JOURNAL_POSTS.filter(
    (item) => item.slug !== post.slug && !bySlug.some((existing) => existing.slug === item.slug),
  );
  return [...bySlug, ...fallback].slice(0, count);
}

export function getAdjacentJournalPosts(slug: string): {
  prev: JournalPost | null;
  next: JournalPost | null;
} {
  const index = JOURNAL_POSTS.findIndex((post) => post.slug === slug);
  if (index === -1) return { prev: null, next: null };
  return {
    prev: index > 0 ? JOURNAL_POSTS[index - 1] : null,
    next: index < JOURNAL_POSTS.length - 1 ? JOURNAL_POSTS[index + 1] : null,
  };
}

export function slugifyCategory(category: JournalCategory): string {
  return category
    .toLowerCase()
    .replace(/&/g, 'and')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

export function findCategoryBySlug(categorySlug: string): JournalCategory | undefined {
  const normalized = categorySlug.toLowerCase();
  return JOURNAL_CATEGORIES.find(
    (cat): cat is JournalCategory => cat !== 'All' && slugifyCategory(cat) === normalized,
  );
}
