import { Link } from 'wouter';
import type { JournalPost } from '../data/journalPosts';

interface BlogCardProps {
  post: JournalPost;
  variant?: 'grid' | 'compact';
}

export function formatJournalDate(dateStr: string): string {
  const date = new Date(dateStr);
  if (Number.isNaN(date.getTime())) return dateStr;
  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function BlogCard({ post, variant = 'grid' }: BlogCardProps) {
  return (
    <Link
      href={`/blog/${post.slug}`}
      className={`journal-card journal-card-${variant}`}
      aria-label={`Read article: ${post.title}`}
    >
      <div className="journal-card-media">
        <img
          src={post.coverImage}
          alt={post.coverAlt}
          loading="lazy"
          decoding="async"
          width={640}
          height={400}
        />
      </div>
      <div className="journal-card-body">
        <span className="journal-card-category">{post.category}</span>
        <h3 className="journal-card-title">{post.title}</h3>
        {variant === 'grid' && <p className="journal-card-excerpt">{post.excerpt}</p>}
        <div className="journal-card-meta">
          <span>{post.readTime}</span>
          <span aria-hidden="true">·</span>
          <time dateTime={post.publishDate}>{formatJournalDate(post.publishDate)}</time>
        </div>
      </div>
    </Link>
  );
}
