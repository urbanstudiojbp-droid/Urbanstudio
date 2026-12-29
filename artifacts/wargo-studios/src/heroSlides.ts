export interface HeroSlide {
  id: string;
  src: string;
  alt: string;
  caption: string;
  isDefault?: boolean;
}

export const DEFAULT_HERO_SLIDES: HeroSlide[] = [
  {
    id: 'default-slide-1',
    src: 'https://images.pexels.com/photos/1024993/pexels-photo-1024993.jpeg?auto=compress&cs=tinysrgb&w=1600',
    alt: 'A couple sharing a joyful embrace during their wedding celebration',
    caption: 'Moments worth remembering',
    isDefault: true,
  },
  {
    id: 'default-slide-2',
    src: 'https://images.pexels.com/photos/1444442/pexels-photo-1444442.jpeg?auto=compress&cs=tinysrgb&w=1600',
    alt: 'A wedding celebration bathed in warm light',
    caption: 'Timeless celebrations',
    isDefault: true,
  },
  {
    id: 'default-slide-3',
    src: 'https://images.pexels.com/photos/1858175/pexels-photo-1858175.jpeg?auto=compress&cs=tinysrgb&w=1600',
    alt: 'A candid portrait held in warm natural light',
    caption: 'Unscripted emotions',
    isDefault: true,
  },
  {
    id: 'default-slide-4',
    src: 'https://images.pexels.com/photos/291759/pexels-photo-291759.jpeg?auto=compress&cs=tinysrgb&w=1600',
    alt: 'A couple celebrating together outdoors',
    caption: 'Stories in warm color',
    isDefault: true,
  },
  {
    id: 'default-slide-5',
    src: 'https://images.pexels.com/photos/3014856/pexels-photo-3014856.jpeg?auto=compress&cs=tinysrgb&w=1600',
    alt: 'Wedding details and florals in soft daylight',
    caption: 'The little details',
    isDefault: true,
  },
  {
    id: 'default-slide-6',
    src: 'https://images.pexels.com/photos/3760854/pexels-photo-3760854.jpeg?auto=compress&cs=tinysrgb&w=1600',
    alt: 'A smiling portrait bathed in golden sunlight',
    caption: 'Golden hour joy',
    isDefault: true,
  },
];

const HERO_SLIDES_KEY = 'vibrant_studio_hero_slides_v1';
const HERO_SLIDES_EVENT = 'vibrant:hero-slides-updated';

function persistSlides(slides: HeroSlide[]): void {
  try {
    localStorage.setItem(HERO_SLIDES_KEY, JSON.stringify(slides));
    window.dispatchEvent(new CustomEvent(HERO_SLIDES_EVENT, { detail: slides }));
  } catch (err) {
    console.error('Failed to save hero slides:', err);
    throw new Error('Local storage is full. Please remove some photos or choose a smaller image.');
  }
}

export function getHeroSlides(): HeroSlide[] {
  if (typeof window === 'undefined') return DEFAULT_HERO_SLIDES;
  try {
    const raw = localStorage.getItem(HERO_SLIDES_KEY);
    if (raw === null) return DEFAULT_HERO_SLIDES;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed.filter(
        (item): item is HeroSlide =>
          Boolean(item && typeof item.id === 'string' && typeof item.src === 'string'),
      );
    }
  } catch (err) {
    console.error('Failed to read hero slides:', err);
  }
  return DEFAULT_HERO_SLIDES;
}

export function addHeroSlide(data: { src: string; alt?: string; caption?: string }): HeroSlide {
  const current = getHeroSlides();
  const caption = data.caption?.trim() || 'Studio highlight';
  const newSlide: HeroSlide = {
    id: `slide_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    src: data.src.trim(),
    alt: data.alt?.trim() || caption,
    caption,
  };
  persistSlides([newSlide, ...current]);
  return newSlide;
}

export function deleteHeroSlide(id: string): void {
  const current = getHeroSlides();
  persistSlides(current.filter((slide) => slide.id !== id));
}

export function resetHeroSlides(): HeroSlide[] {
  persistSlides(DEFAULT_HERO_SLIDES);
  return DEFAULT_HERO_SLIDES;
}

export function subscribeHeroSlides(callback: (slides: HeroSlide[]) => void): () => void {
  const handler = () => {
    callback(getHeroSlides());
  };
  window.addEventListener(HERO_SLIDES_EVENT, handler);
  window.addEventListener('storage', handler);
  return () => {
    window.removeEventListener(HERO_SLIDES_EVENT, handler);
    window.removeEventListener('storage', handler);
  };
}
