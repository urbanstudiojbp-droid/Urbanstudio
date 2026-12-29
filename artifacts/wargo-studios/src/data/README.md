# Urban Studio Journal — Developer Guide

The Urban Studio Journal is powered by local TypeScript data modules (`src/data/journalTypes.ts`, `src/data/journalArticlesPart1.ts`, `src/data/journalArticlesPart2.ts`, and `src/data/journalPosts.ts`), requiring no external CMS.

## How to Add a New Post

1. Add a new `JournalPost` object to `JOURNAL_POSTS_PART_2` (or create `journalArticlesPart3.ts` and spread it into `JOURNAL_POSTS` in `src/data/journalPosts.ts`).
2. Keep:
   - `slug`: lowercase, hyphenated, unique URL slug (`/blog/<slug>`).
   - `metaTitle`: maximum 60 characters.
   - `metaDescription`: maximum 155 characters.
   - `category`: one of the `JournalCategory` values in `journalTypes.ts`.
   - `publishDate` / `updatedDate`: `YYYY-MM-DD` real publication date.
   - `author`: `"Urban Studio"`.
   - `relatedPosts`: array of 3 valid post slugs.
   - `faq`: 3–4 concise Q&A items (automatically serialized to `FAQPage` JSON-LD).
3. Add the new `/blog/<slug>` URL entry to `public/sitemap.xml`.
4. The `/blog` index, `/blog/category/:category`, and the **From the Journal** footer strip update automatically—no layout edits required.

## How to Update a Published Article

1. Locate the article by `slug` in `src/data/journalArticlesPart1.ts` or `journalArticlesPart2.ts`.
2. Edit `body`, `faq`, `sources`, or metadata directly and update `updatedDate` (and `lastReviewed` if policy/legal facts were re-checked).
3. Run `pnpm run typecheck` and `pnpm --filter @workspace/wargo-studios run build` to verify types and bundle output.
