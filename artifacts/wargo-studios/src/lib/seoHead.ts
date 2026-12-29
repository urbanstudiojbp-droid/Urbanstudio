import { useEffect } from 'react';

interface SeoConfig {
  title: string;
  description: string;
  canonicalPath: string;
  ogType?: 'website' | 'article';
  ogImage?: string;
  jsonLd?: Record<string, unknown>[];
}

function upsertMeta(attr: 'name' | 'property', key: string, content: string): void {
  let el = document.head.querySelector(`meta[${attr}="${key}"]`) as HTMLMetaElement | null;
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertCanonical(href: string): void {
  let link = document.head.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', href);
}

export function usePageSeo(config: SeoConfig): void {
  useEffect(() => {
    const origin = window.location.origin;
    const canonicalUrl = `${origin}${config.canonicalPath}`;

    document.title = config.title;
    upsertMeta('name', 'description', config.description);
    upsertCanonical(canonicalUrl);

    upsertMeta('property', 'og:title', config.title);
    upsertMeta('property', 'og:description', config.description);
    upsertMeta('property', 'og:type', config.ogType ?? 'website');
    upsertMeta('property', 'og:url', canonicalUrl);
    if (config.ogImage) {
      upsertMeta('property', 'og:image', config.ogImage);
      upsertMeta('name', 'twitter:image', config.ogImage);
    }

    upsertMeta('name', 'twitter:card', 'summary_large_image');
    upsertMeta('name', 'twitter:title', config.title);
    upsertMeta('name', 'twitter:description', config.description);

    const existingScripts = document.head.querySelectorAll('script[data-urban-jsonld="true"]');
    existingScripts.forEach((node) => node.remove());

    if (config.jsonLd && config.jsonLd.length > 0) {
      for (const schema of config.jsonLd) {
        const script = document.createElement('script');
        script.type = 'application/ld+json';
        script.setAttribute('data-urban-jsonld', 'true');
        script.textContent = JSON.stringify(schema).replace(/</g, '\\u003c');
        document.head.appendChild(script);
      }
    }

    return () => {
      const scripts = document.head.querySelectorAll('script[data-urban-jsonld="true"]');
      scripts.forEach((node) => node.remove());
    };
  }, [config.title, config.description, config.canonicalPath, config.ogType, config.ogImage, config.jsonLd]);
}
