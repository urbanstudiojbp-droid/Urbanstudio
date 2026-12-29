import { Fragment, useEffect, useMemo, useState, type ReactNode } from 'react';
import { Link } from 'wouter';
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  Check,
  ChevronRight,
  Clock,
  Copy,
  ExternalLink,
  Lightbulb,
  Phone,
} from 'lucide-react';
import { FaInstagram, FaWhatsapp } from 'react-icons/fa';
import {
  getAdjacentJournalPosts,
  getJournalPostBySlug,
  getRelatedJournalPosts,
  slugifyCategory,
} from '../data/journalPosts';
import { SiteHeader } from '../components/SiteHeader';
import { SiteFooter } from '../components/SiteFooter';
import { BlogCard, formatJournalDate } from '../components/BlogCard';
import { usePageSeo } from '../lib/seoHead';
import '../studio.css';
import '../journal.css';

interface JournalArticleProps {
  slug: string;
}

interface TocHeading {
  id: string;
  text: string;
}

function slugifyHeading(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

function extractHeadings(body: string): TocHeading[] {
  const headings: TocHeading[] = [];
  for (const line of body.split('\n')) {
    if (line.startsWith('## ')) {
      const text = line.slice(3).trim();
      headings.push({ id: slugifyHeading(text), text });
    }
  }
  return headings;
}

function renderInline(text: string): ReactNode[] {
  const tokens: ReactNode[] = [];
  const pattern = /(\*\*[^*]+\*\*|\[[^\]]+\]\([^)]+\))/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let keyCounter = 0;

  while ((match = pattern.exec(text)) !== null) {
    if (match.index > lastIndex) {
      tokens.push(text.slice(lastIndex, match.index));
    }
    const token = match[0];
    if (token.startsWith('**') && token.endsWith('**')) {
      tokens.push(<strong key={`b-${keyCounter++}`}>{token.slice(2, -2)}</strong>);
    } else if (token.startsWith('[')) {
      const linkMatch = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(token);
      if (linkMatch) {
        const [, label, href] = linkMatch;
        if (href.startsWith('/blog')) {
          tokens.push(
            <Link key={`l-${keyCounter++}`} href={href} className="journal-inline-link">
              {label}
            </Link>,
          );
        } else if (href.startsWith('http')) {
          tokens.push(
            <a
              key={`e-${keyCounter++}`}
              href={href}
              target="_blank"
              rel="noreferrer"
              className="journal-inline-link"
            >
              {label}
            </a>,
          );
        } else {
          tokens.push(
            <a key={`a-${keyCounter++}`} href={href} className="journal-inline-link">
              {label}
            </a>,
          );
        }
      }
    }
    lastIndex = pattern.lastIndex;
  }

  if (lastIndex < text.length) {
    tokens.push(text.slice(lastIndex));
  }
  return tokens;
}

function ArticleBodyRenderer({ body }: { body: string }) {
  const blocks: ReactNode[] = [];
  const lines = body.split('\n');
  let i = 0;
  let blockKey = 0;

  while (i < lines.length) {
    const line = lines[i].trimEnd();

    if (!line.trim()) {
      i += 1;
      continue;
    }

    // Inline image directive: [IMAGE: url | caption | alt]
    if (line.startsWith('[IMAGE:')) {
      const imgMatch = /^\[IMAGE:\s*([^|]+)\|\s*([^|]+)\|\s*([^\]]+)\]$/.exec(line);
      if (imgMatch) {
        const [, src, caption, alt] = imgMatch;
        blocks.push(
          <figure key={`fig-${blockKey++}`} className="journal-figure">
            <img
              src={src.trim()}
              alt={alt.trim()}
              loading="lazy"
              decoding="async"
              width={960}
              height={600}
            />
            <figcaption>{caption.trim()}</figcaption>
          </figure>,
        );
      }
      i += 1;
      continue;
    }

    // H2 heading
    if (line.startsWith('## ')) {
      const text = line.slice(3).trim();
      blocks.push(
        <h2 key={`h2-${blockKey++}`} id={slugifyHeading(text)}>
          {text}
        </h2>,
      );
      i += 1;
      continue;
    }

    // H3 heading
    if (line.startsWith('### ')) {
      blocks.push(<h3 key={`h3-${blockKey++}`}>{line.slice(4).trim()}</h3>);
      i += 1;
      continue;
    }

    // Pro Tip / Blockquote
    if (line.startsWith('> ')) {
      const quoteLines: string[] = [];
      while (i < lines.length && lines[i].startsWith('> ')) {
        quoteLines.push(lines[i].slice(2).trim());
        i += 1;
      }
      const combined = quoteLines.join(' ').replace(/^\*\*Pro Tip:\*\*\s*/i, '');
      blocks.push(
        <aside key={`tip-${blockKey++}`} className="journal-protip" aria-label="Pro Tip">
          <div className="journal-protip-label">
            <Lightbulb size={15} aria-hidden="true" />
            <span>PRO TIP</span>
          </div>
          <p>{renderInline(combined)}</p>
        </aside>,
      );
      continue;
    }

    // Markdown table
    if (line.startsWith('|')) {
      const tableLines: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith('|')) {
        tableLines.push(lines[i].trim());
        i += 1;
      }
      if (tableLines.length >= 2) {
        const parseRow = (row: string) =>
          row
            .split('|')
            .slice(1, -1)
            .map((cell) => cell.trim());
        const headers = parseRow(tableLines[0]);
        const bodyRows = tableLines.slice(2).map(parseRow);
        blocks.push(
          <div key={`tbl-${blockKey++}`} className="journal-table-wrap">
            <table className="journal-table">
              <thead>
                <tr>
                  {headers.map((head, hIdx) => (
                    <th key={hIdx} scope="col">
                      {head}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {bodyRows.map((row, rIdx) => (
                  <tr key={rIdx}>
                    {row.map((cell, cIdx) => (
                      <td key={cIdx}>{renderInline(cell)}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>,
        );
      }
      continue;
    }

    // Unordered list
    if (line.startsWith('- ')) {
      const items: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith('- ')) {
        items.push(lines[i].trim().slice(2));
        i += 1;
      }
      blocks.push(
        <ul key={`ul-${blockKey++}`} className="journal-list">
          {items.map((item, idx) => (
            <li key={idx}>{renderInline(item)}</li>
          ))}
        </ul>,
      );
      continue;
    }

    // Ordered list
    if (/^\d+\.\s+/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^\d+\.\s+/, ''));
        i += 1;
      }
      blocks.push(
        <ol key={`ol-${blockKey++}`} className="journal-list journal-list-ordered">
          {items.map((item, idx) => (
            <li key={idx}>{renderInline(item)}</li>
          ))}
        </ol>,
      );
      continue;
    }

    // Paragraph (or disclaimer italic block)
    const paraLines: string[] = [];
    while (
      i < lines.length &&
      lines[i].trim() &&
      !lines[i].startsWith('#') &&
      !lines[i].startsWith('> ') &&
      !lines[i].startsWith('|') &&
      !lines[i].startsWith('- ') &&
      !/^\d+\.\s+/.test(lines[i].trim()) &&
      !lines[i].startsWith('[IMAGE:')
    ) {
      paraLines.push(lines[i].trim());
      i += 1;
    }
    const text = paraLines.join(' ');
    if (text.startsWith('*Disclaimer:')) {
      blocks.push(
        <p key={`p-${blockKey++}`} className="journal-disclaimer">
          {text.slice(1, -1)}
        </p>,
      );
    } else {
      blocks.push(<p key={`p-${blockKey++}`}>{renderInline(text)}</p>);
    }
  }

  return <Fragment>{blocks}</Fragment>;
}

export default function JournalArticle({ slug }: JournalArticleProps) {
  const post = getJournalPostBySlug(slug);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
    setCopied(false);
  }, [slug]);

  const headings = useMemo(() => (post ? extractHeadings(post.body) : []), [post]);
  const relatedPosts = useMemo(() => (post ? getRelatedJournalPosts(post, 3) : []), [post]);
  const { prev, next } = useMemo(() => getAdjacentJournalPosts(slug), [slug]);

  const jsonLd = useMemo(() => {
    if (!post) return undefined;
    const articleUrl =
      typeof window !== 'undefined' ? `${window.location.origin}/blog/${post.slug}` : `/blog/${post.slug}`;
    return [
      {
        '@context': 'https://schema.org',
        '@type': 'Article',
        headline: post.title,
        description: post.metaDescription,
        image: [post.coverImage],
        datePublished: post.publishDate,
        dateModified: post.updatedDate,
        author: {
          '@type': 'Organization',
          name: post.author,
        },
        publisher: {
          '@type': 'Organization',
          name: 'Urban Studio',
        },
        mainEntityOfPage: {
          '@type': 'WebPage',
          '@id': articleUrl,
        },
      },
      {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: post.faq.map((item) => ({
          '@type': 'Question',
          name: item.question,
          acceptedAnswer: {
            '@type': 'Answer',
            text: item.answer,
          },
        })),
      },
    ];
  }, [post]);

  usePageSeo({
    title: post ? post.metaTitle : 'Article Not Found | Urban Studio Journal',
    description: post
      ? post.metaDescription
      : 'Browse photography and visual storytelling guides from Urban Studio in Jabalpur.',
    canonicalPath: post ? `/blog/${post.slug}` : '/blog',
    ogType: post ? 'article' : 'website',
    ogImage: post?.coverImage,
    jsonLd,
  });

  if (!post) {
    return (
      <div className="vibrant-home journal-shell-root">
        <SiteHeader activePath="/blog" />
        <main className="journal-page">
          <div className="studio-shell journal-not-found">
            <span className="journal-eyebrow">URBAN STUDIO JOURNAL</span>
            <h1>Article not found</h1>
            <p>The guide you requested may have moved or is not available.</p>
            <Link href="/blog" className="journal-reset-btn">
              Back to Journal
            </Link>
          </div>
        </main>
        <SiteFooter />
      </div>
    );
  }

  const shareUrl =
    typeof window !== 'undefined' ? `${window.location.origin}/blog/${post.slug}` : `/blog/${post.slug}`;
  const whatsappShareHref = `https://wa.me/?text=${encodeURIComponent(`${post.title} — ${shareUrl}`)}`;

  async function handleCopyLink() {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="vibrant-home journal-shell-root">
      <SiteHeader activePath={`/blog/${post.slug}`} />

      <main className="journal-page">
        <article className="journal-article">
          <header className="journal-article-header studio-shell">
            <nav className="journal-breadcrumbs" aria-label="Breadcrumb">
              <Link href="/">Home</Link>
              <ChevronRight size={13} aria-hidden="true" />
              <Link href="/blog">Journal</Link>
              <ChevronRight size={13} aria-hidden="true" />
              <Link href={`/blog/category/${slugifyCategory(post.category)}`}>{post.category}</Link>
              <ChevronRight size={13} aria-hidden="true" />
              <span aria-current="page">{post.title}</span>
            </nav>

            <h1>{post.title}</h1>

            <div className="journal-article-meta">
              <span className="journal-meta-chip">{post.category}</span>
              <span>
                <Calendar size={14} aria-hidden="true" />{' '}
                <time dateTime={post.publishDate}>{formatJournalDate(post.publishDate)}</time>
              </span>
              <span>
                <Clock size={14} aria-hidden="true" /> {post.readTime}
              </span>
              <span>By {post.author}</span>
              {post.lastReviewed && (
                <span>Information checked: {formatJournalDate(post.lastReviewed)}</span>
              )}
            </div>

            <div className="journal-cover-frame">
              <img
                src={post.coverImage}
                alt={post.coverAlt}
                width={1200}
                height={750}
                loading="eager"
                decoding="async"
              />
            </div>
          </header>

          <div className="journal-article-layout studio-shell">
            {headings.length > 0 && (
              <aside className="journal-toc-col" aria-label="Table of contents">
                <div className="journal-toc-sticky">
                  <span className="journal-toc-title">IN THIS GUIDE</span>
                  <ol className="journal-toc-list">
                    {headings.map((h) => (
                      <li key={h.id}>
                        <a href={`#${h.id}`}>{h.text}</a>
                      </li>
                    ))}
                  </ol>
                </div>

                <details className="journal-toc-mobile">
                  <summary>Table of Contents ({headings.length} sections)</summary>
                  <ol className="journal-toc-list">
                    {headings.map((h) => (
                      <li key={h.id}>
                        <a href={`#${h.id}`}>{h.text}</a>
                      </li>
                    ))}
                  </ol>
                </details>
              </aside>
            )}

            <div className="journal-prose-col">
              <div className="journal-prose">
                <ArticleBodyRenderer body={post.body} />
              </div>

              {post.sources && post.sources.length > 0 && (
                <section className="journal-sources" aria-labelledby="sources-heading">
                  <h2 id="sources-heading">Sources &amp; Further Reading</h2>
                  <ul>
                    {post.sources.map((src) => (
                      <li key={src.url}>
                        <a href={src.url} target="_blank" rel="noreferrer">
                          {src.label} <ExternalLink size={12} aria-hidden="true" />
                        </a>
                      </li>
                    ))}
                  </ul>
                  {post.lastReviewed && (
                    <p className="journal-reviewed-note">
                      Last reviewed against official sources on {formatJournalDate(post.lastReviewed)}. Policies
                      and permissions can change; always confirm current requirements directly before your shoot.
                    </p>
                  )}
                </section>
              )}

              {post.faq.length > 0 && (
                <section className="journal-faq-section" aria-labelledby="faq-heading">
                  <h2 id="faq-heading">Frequently Asked Questions</h2>
                  <div className="journal-faq-list">
                    {post.faq.map((item) => (
                      <details key={item.question} className="journal-faq-item">
                        <summary>{item.question}</summary>
                        <p>{item.answer}</p>
                      </details>
                    ))}
                  </div>
                </section>
              )}

              {/* Share & Tags Bar */}
              <div className="journal-share-bar">
                <span className="journal-share-label">Share this guide:</span>
                <div className="journal-share-actions">
                  <a
                    href={whatsappShareHref}
                    target="_blank"
                    rel="noreferrer"
                    className="journal-share-btn journal-share-wa"
                  >
                    <FaWhatsapp size={15} aria-hidden="true" /> WhatsApp
                  </a>
                  <button type="button" onClick={() => void handleCopyLink()} className="journal-share-btn">
                    {copied ? <Check size={14} aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />}
                    {copied ? 'Link Copied' : 'Copy Link'}
                  </button>
                  <a
                    href="https://www.instagram.com/the_bridestudio/"
                    target="_blank"
                    rel="noreferrer"
                    className="journal-share-btn"
                  >
                    <FaInstagram size={15} aria-hidden="true" /> Urban Studio Instagram
                  </a>
                </div>
              </div>

              {/* Author / CTA Panel */}
              <section className="journal-cta-panel" aria-label="Plan a shoot with Urban Studio">
                <div>
                  <span className="journal-eyebrow">URBAN STUDIO · JABALPUR</span>
                  <h2>Planning a shoot in Jabalpur? Talk to Urban Studio.</h2>
                  <p>
                    Led by Owner &amp; Photographer Sunil Gupta (30 years of photography experience) with a 25+
                    year Urban Studio legacy. Visit us at Samdareey Mall, Civic Centre, or Gupta Studio,
                    Ranjhi, Jabalpur.
                  </p>
                </div>
                <div className="journal-cta-actions">
                  <a href="/#contact" className="journal-cta-primary">
                    Enquire Now <ArrowRight size={15} />
                  </a>
                  <a href="/#experience" className="journal-cta-secondary">
                    Explore Services
                  </a>
                  <a
                    href="https://wa.me/919301455577"
                    target="_blank"
                    rel="noreferrer"
                    className="journal-cta-whatsapp"
                  >
                    <FaWhatsapp size={15} aria-hidden="true" /> WhatsApp
                  </a>
                  <a href="tel:+919301455577" className="journal-cta-secondary">
                    <Phone size={14} aria-hidden="true" /> +91 93014 55577
                  </a>
                </div>
              </section>

              {/* Previous / Next Navigation */}
              <nav className="journal-prev-next" aria-label="Adjacent articles">
                {prev ? (
                  <Link href={`/blog/${prev.slug}`} className="journal-nav-card">
                    <span>
                      <ArrowLeft size={13} aria-hidden="true" /> Previous Guide
                    </span>
                    <strong>{prev.title}</strong>
                  </Link>
                ) : (
                  <span />
                )}
                {next && (
                  <Link href={`/blog/${next.slug}`} className="journal-nav-card journal-nav-card-next">
                    <span>
                      Next Guide <ArrowRight size={13} aria-hidden="true" />
                    </span>
                    <strong>{next.title}</strong>
                  </Link>
                )}
              </nav>
            </div>
          </div>

          {/* Related Posts */}
          <section className="journal-related-section studio-shell" aria-labelledby="related-heading">
            <div className="journal-related-head">
              <div>
                <span className="journal-eyebrow">CONTINUE READING</span>
                <h2 id="related-heading">Related Articles</h2>
              </div>
              <Link href="/blog" className="journal-related-all">
                View all posts <ArrowRight size={14} />
              </Link>
            </div>
            <div className="journal-grid">
              {relatedPosts.map((rel) => (
                <BlogCard key={rel.id} post={rel} variant="grid" />
              ))}
            </div>
          </section>
        </article>
      </main>

      <SiteFooter />
    </div>
  );
}
