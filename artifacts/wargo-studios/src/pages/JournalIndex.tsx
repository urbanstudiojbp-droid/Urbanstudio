import { useEffect, useMemo, useState } from 'react';
import { useLocation } from 'wouter';
import { Search, X } from 'lucide-react';
import {
  JOURNAL_CATEGORIES,
  JOURNAL_POSTS,
  findCategoryBySlug,
  slugifyCategory,
  type JournalCategory,
} from '../data/journalPosts';
import { SiteHeader } from '../components/SiteHeader';
import { SiteFooter } from '../components/SiteFooter';
import { BlogCard } from '../components/BlogCard';
import { usePageSeo } from '../lib/seoHead';
import '../studio.css';
import '../journal.css';

interface JournalIndexProps {
  initialCategorySlug?: string;
}

export default function JournalIndex({ initialCategorySlug }: JournalIndexProps) {
  const [, setLocation] = useLocation();
  const resolvedCategory = initialCategorySlug
    ? findCategoryBySlug(initialCategorySlug) ?? 'All'
    : 'All';

  const [activeCategory, setActiveCategory] = useState<'All' | JournalCategory>(resolvedCategory);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    setActiveCategory(resolvedCategory);
  }, [resolvedCategory]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [initialCategorySlug]);

  const categoryCounts = useMemo(() => {
    const counts = new Map<'All' | JournalCategory, number>();
    counts.set('All', JOURNAL_POSTS.length);
    for (const cat of JOURNAL_CATEGORIES) {
      if (cat !== 'All') counts.set(cat, 0);
    }
    for (const post of JOURNAL_POSTS) {
      counts.set(post.category, (counts.get(post.category) ?? 0) + 1);
    }
    return counts;
  }, []);

  const filteredPosts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return JOURNAL_POSTS.filter((post) => {
      if (activeCategory !== 'All' && post.category !== activeCategory) return false;
      if (!q) return true;
      return (
        post.title.toLowerCase().includes(q) ||
        post.excerpt.toLowerCase().includes(q) ||
        post.category.toLowerCase().includes(q) ||
        post.tags.some((tag) => tag.toLowerCase().includes(q))
      );
    });
  }, [activeCategory, searchQuery]);

  const canonicalPath =
    activeCategory === 'All' ? '/blog' : `/blog/category/${slugifyCategory(activeCategory)}`;

  const jsonLd = useMemo(
    () => [
      {
        '@context': 'https://schema.org',
        '@type': 'Blog',
        name: 'Urban Studio Journal',
        description:
          'Planning guides, lighting advice, and visual storytelling articles from Urban Studio in Jabalpur.',
        publisher: {
          '@type': 'Organization',
          name: 'Urban Studio',
        },
        blogPost: JOURNAL_POSTS.map((post) => ({
          '@type': 'BlogPosting',
          headline: post.title,
          datePublished: post.publishDate,
          dateModified: post.updatedDate,
          author: { '@type': 'Organization', name: 'Urban Studio' },
        })),
      },
    ],
    [],
  );

  usePageSeo({
    title:
      activeCategory === 'All'
        ? 'Journal — Stories & Guides | Urban Studio Jabalpur'
        : `${activeCategory} Guides — Journal | Urban Studio`,
    description:
      'Practical photography, pre-wedding, maternity, e-commerce product, and event production guides from Urban Studio in Jabalpur, Madhya Pradesh.',
    canonicalPath,
    ogType: 'website',
    ogImage: JOURNAL_POSTS[0]?.coverImage,
    jsonLd,
  });

  function handleSelectCategory(category: 'All' | JournalCategory) {
    setActiveCategory(category);
    if (category === 'All') {
      setLocation('/blog');
    } else {
      setLocation(`/blog/category/${slugifyCategory(category)}`);
    }
  }

  return (
    <div className="vibrant-home journal-shell-root">
      <SiteHeader activePath={canonicalPath} />

      <main className="journal-page">
        <section className="journal-hero">
          <div className="studio-shell journal-hero-inner">
            <span className="journal-eyebrow">STORIES &amp; PLANNING GUIDES · JABALPUR</span>
            <h1>Journal</h1>
            <p className="journal-hero-intro">
              Practical photography, cinematography, and event production guides from{' '}
              <strong>Urban Studio</strong> in Jabalpur—sharing thoughtful advice shaped by over 25 years of
              studio heritage and Sunil Gupta’s 30 years of experience.
            </p>
          </div>
        </section>

        <section className="journal-index-section studio-shell" aria-label="Browse journal articles">
          <div className="journal-controls">
            <div className="journal-search-wrap">
              <label htmlFor="journal-search-input" className="journal-sr-only">
                Search journal articles
              </label>
              <Search size={16} className="journal-search-icon" aria-hidden="true" />
              <input
                id="journal-search-input"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search weddings, Jabalpur spots, Amazon, drone..."
                className="journal-search-input"
              />
              {searchQuery && (
                <button
                  type="button"
                  className="journal-search-clear"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search query"
                >
                  <X size={14} />
                </button>
              )}
            </div>

            <div className="journal-category-row" role="tablist" aria-label="Filter articles by category">
              {JOURNAL_CATEGORIES.map((category) => {
                const count = categoryCounts.get(category) ?? 0;
                const isActive = activeCategory === category;
                return (
                  <button
                    key={category}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    className={`journal-filter-pill${isActive ? ' is-active' : ''}`}
                    onClick={() => handleSelectCategory(category)}
                  >
                    {category} ({count})
                  </button>
                );
              })}
            </div>
          </div>

          {filteredPosts.length > 0 ? (
            <div className="journal-grid" key={`${activeCategory}-${searchQuery}`}>
              {filteredPosts.map((post) => (
                <BlogCard key={post.id} post={post} variant="grid" />
              ))}
            </div>
          ) : (
            <div className="journal-empty-state" role="status">
              <h2>No articles match your filter.</h2>
              <p>
                Try another search term or view all {JOURNAL_POSTS.length} planning guides from Urban Studio.
              </p>
              <button
                type="button"
                className="journal-reset-btn"
                onClick={() => {
                  setSearchQuery('');
                  handleSelectCategory('All');
                }}
              >
                Show all articles
              </button>
            </div>
          )}
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
