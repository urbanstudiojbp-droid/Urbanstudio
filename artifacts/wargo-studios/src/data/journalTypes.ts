export type JournalCategory =
  | 'Weddings'
  | 'Pre-Wedding'
  | 'Candid & Traditional'
  | 'Maternity & Baby'
  | 'Fashion'
  | 'Product'
  | 'Rentals';

export interface JournalFaqItem {
  question: string;
  answer: string;
}

export interface JournalInternalLink {
  label: string;
  href: string;
}

export interface JournalSourceLink {
  label: string;
  url: string;
}

export interface JournalFeaturedImageSuggestion {
  subject: string;
  filename: string;
  altText: string;
}

export interface JournalPost {
  id: string;
  slug: string;
  title: string;
  metaTitle: string;
  metaDescription: string;
  primaryKeyword: string;
  secondaryKeywords: string[];
  category: JournalCategory;
  tags: string[];
  coverImage: string;
  coverAlt: string;
  featuredImageSuggestion: JournalFeaturedImageSuggestion;
  inBodyImageAlts: string[];
  excerpt: string;
  readTime: string;
  publishDate: string;
  updatedDate: string;
  lastReviewed?: string;
  author: 'Urban Studio';
  body: string;
  faq: JournalFaqItem[];
  internalLinks: JournalInternalLink[];
  relatedPosts: string[];
  sources?: JournalSourceLink[];
  featured: boolean;
  order: number;
}
