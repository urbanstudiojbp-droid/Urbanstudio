import type { GalleryItem } from '@workspace/api-client-react';
import type { LocalGalleryItem } from '../localGallery';

export const PORTFOLIO_CATEGORIES = [
  'All',
  'Wedding Photography',
  'Pre-Wedding Cinematic Video',
  'Candid (Photo & Video)',
  'Traditional (Photo & Video)',
  'Maternity Photography',
  'Baby Photoshoot',
  'Fashion Photography',
  'Product Photography',
  'LED Wall on Rent',
  'Drone on Rent',
] as const;

export type PortfolioCategory = (typeof PORTFOLIO_CATEGORIES)[number];
export type SpecificPortfolioCategory = Exclude<PortfolioCategory, 'All'>;
export type PortfolioMediaType = 'photo' | 'video' | 'rental';

export interface PortfolioGalleryEntry {
  id: string;
  category: SpecificPortfolioCategory;
  title: string;
  subtitle: string;
  type: PortfolioMediaType;
  image: string;
  videoUrl?: string;
  poster: string;
  featured: boolean;
  order: number;
  duration?: string;
  cameraBody?: string | null;
  isLocal?: boolean;
}

const SAMPLE_VIDEO_URL = 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4';
const ALT_SAMPLE_VIDEO_URL = 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/friday.mp4';

const STARTER_VIDEO_META: Record<string, { videoUrl: string; duration: string }> = {
  '00000000-0000-4000-8000-000000000004': { videoUrl: SAMPLE_VIDEO_URL, duration: '1:24' },
  '00000000-0000-4000-8000-000000000005': { videoUrl: ALT_SAMPLE_VIDEO_URL, duration: '0:58' },
  '00000000-0000-4000-8000-000000000006': { videoUrl: SAMPLE_VIDEO_URL, duration: '0:45' },
  '00000000-0000-4000-8000-000000000008': { videoUrl: ALT_SAMPLE_VIDEO_URL, duration: '0:52' },
  '00000000-0000-4000-8000-000000000011': { videoUrl: SAMPLE_VIDEO_URL, duration: '1:40' },
};

export const PORTFOLIO_GALLERY_ITEMS: PortfolioGalleryEntry[] = [
  // 1. Wedding Photography (type: "photo")
  {
    id: 'wed-photo-01',
    category: 'Wedding Photography',
    title: 'Vows at Golden Hour',
    subtitle: 'Sun-drenched outdoor ceremony portraits framed with warm editorial restraint.',
    type: 'photo',
    image: 'https://images.pexels.com/photos/1024993/pexels-photo-1024993.jpeg?auto=compress&cs=tinysrgb&w=1200',
    poster: 'https://images.pexels.com/photos/1024993/pexels-photo-1024993.jpeg?auto=compress&cs=tinysrgb&w=1200',
    featured: true,
    order: 1,
    cameraBody: 'Sony A7R V · 50mm f/1.2',
  },
  {
    id: 'wed-photo-02',
    category: 'Wedding Photography',
    title: 'Quiet Before the Aisle',
    subtitle: 'Intimate bridal getting-ready light captured before the celebration begins.',
    type: 'photo',
    image: 'https://images.pexels.com/photos/1858175/pexels-photo-1858175.jpeg?auto=compress&cs=tinysrgb&w=1200',
    poster: 'https://images.pexels.com/photos/1858175/pexels-photo-1858175.jpeg?auto=compress&cs=tinysrgb&w=1200',
    featured: true,
    order: 2,
    cameraBody: 'Canon EOS R5 · 85mm f/1.4',
  },
  {
    id: 'wed-photo-03',
    category: 'Wedding Photography',
    title: 'First Dance Glow',
    subtitle: 'Soft reception spotlights and unhurried movement on the dance floor.',
    type: 'photo',
    image: 'https://images.pexels.com/photos/1444442/pexels-photo-1444442.jpeg?auto=compress&cs=tinysrgb&w=1200',
    poster: 'https://images.pexels.com/photos/1444442/pexels-photo-1444442.jpeg?auto=compress&cs=tinysrgb&w=1200',
    featured: false,
    order: 3,
    cameraBody: 'Sony A7 IV · 35mm f/1.4',
  },

  // 2. Pre-Wedding Cinematic Video (type: "video")
  {
    id: 'prewed-vid-01',
    category: 'Pre-Wedding Cinematic Video',
    title: 'Dusk & Silhouettes',
    subtitle: 'Anamorphic sunset reel following two quiet hours along the coastline.',
    type: 'video',
    image: 'https://images.pexels.com/photos/3014857/pexels-photo-3014857.jpeg?auto=compress&cs=tinysrgb&w=1200',
    poster: 'https://images.pexels.com/photos/3014857/pexels-photo-3014857.jpeg?auto=compress&cs=tinysrgb&w=1200',
    videoUrl: SAMPLE_VIDEO_URL,
    duration: '1:24',
    featured: true,
    order: 4,
    cameraBody: 'Sony FX3 · Cinema Reel',
  },
  {
    id: 'prewed-vid-02',
    category: 'Pre-Wedding Cinematic Video',
    title: 'Garden Waltz Film',
    subtitle: 'Slow-motion romantic story set beneath warm evening string lights.',
    type: 'video',
    image: 'https://images.pexels.com/photos/30279928/pexels-photo-30279928/free-photo-of-romantic-wedding-couple-dancing-in-garden.jpeg?auto=compress&cs=tinysrgb&w=1200',
    poster: 'https://images.pexels.com/photos/30279928/pexels-photo-30279928/free-photo-of-romantic-wedding-couple-dancing-in-garden.jpeg?auto=compress&cs=tinysrgb&w=1200',
    videoUrl: SAMPLE_VIDEO_URL,
    duration: '0:58',
    featured: true,
    order: 5,
    cameraBody: 'RED Komodo 6K',
  },
  {
    id: 'prewed-vid-03',
    category: 'Pre-Wedding Cinematic Video',
    title: 'Midnight Sparkles Teaser',
    subtitle: 'Short-form pre-wedding teaser cut for save-the-date announcements.',
    type: 'video',
    image: 'https://images.pexels.com/photos/38551352/pexels-photo-38551352/free-photo-of-romantic-wedding-dance-under-twinkling-lights.jpeg?auto=compress&cs=tinysrgb&w=1200',
    poster: 'https://images.pexels.com/photos/38551352/pexels-photo-38551352/free-photo-of-romantic-wedding-dance-under-twinkling-lights.jpeg?auto=compress&cs=tinysrgb&w=1200',
    videoUrl: SAMPLE_VIDEO_URL,
    duration: '0:45',
    featured: false,
    order: 6,
    cameraBody: 'Sony FX6 · Gimbal',
  },

  // 3. Candid (Photo & Video) (mixed photo & video)
  {
    id: 'candid-01',
    category: 'Candid (Photo & Video)',
    title: 'Unscripted Laughter',
    subtitle: 'Real smiles caught mid-conversation without a single posed cue.',
    type: 'photo',
    image: 'https://images.pexels.com/photos/19982656/pexels-photo-19982656/free-photo-of-smiling-man-and-woman-in-dress-holding-hands.jpeg?auto=compress&cs=tinysrgb&w=1200',
    poster: 'https://images.pexels.com/photos/19982656/pexels-photo-19982656/free-photo-of-smiling-man-and-woman-in-dress-holding-hands.jpeg?auto=compress&cs=tinysrgb&w=1200',
    featured: true,
    order: 7,
    cameraBody: 'Leica Q3 · 28mm',
  },
  {
    id: 'candid-02',
    category: 'Candid (Photo & Video)',
    title: 'Between the Toasts',
    subtitle: 'Handheld highlight clip preserving ambient laughter and clinking glasses.',
    type: 'video',
    image: 'https://images.pexels.com/photos/3014856/pexels-photo-3014856.jpeg?auto=compress&cs=tinysrgb&w=1200',
    poster: 'https://images.pexels.com/photos/3014856/pexels-photo-3014856.jpeg?auto=compress&cs=tinysrgb&w=1200',
    videoUrl: SAMPLE_VIDEO_URL,
    duration: '0:52',
    featured: false,
    order: 8,
    cameraBody: 'Sony A7S III · Handheld',
  },
  {
    id: 'candid-03',
    category: 'Candid (Photo & Video)',
    title: 'Good Company',
    subtitle: 'Warm stolen glances between friends and family during cocktail hour.',
    type: 'photo',
    image: 'https://images.pexels.com/photos/291759/pexels-photo-291759.jpeg?auto=compress&cs=tinysrgb&w=1200',
    poster: 'https://images.pexels.com/photos/291759/pexels-photo-291759.jpeg?auto=compress&cs=tinysrgb&w=1200',
    featured: false,
    order: 9,
    cameraBody: 'Nikon Z8 · 50mm f/1.2',
  },

  // 4. Traditional (Photo & Video) (mixed photo & video)
  {
    id: 'trad-01',
    category: 'Traditional (Photo & Video)',
    title: 'Crimson Bridal Reflection',
    subtitle: 'Classic royal bridal portrait honoring intricate zari, jewellery, and heritage.',
    type: 'photo',
    image: 'https://images.pexels.com/photos/28941551/pexels-photo-28941551/free-photo-of-elegant-bride-in-traditional-attire-mirror-reflection.jpeg?auto=compress&cs=tinysrgb&w=1200',
    poster: 'https://images.pexels.com/photos/28941551/pexels-photo-28941551/free-photo-of-elegant-bride-in-traditional-attire-mirror-reflection.jpeg?auto=compress&cs=tinysrgb&w=1200',
    featured: true,
    order: 10,
    cameraBody: 'Canon EOS R5 · 50mm',
  },
  {
    id: 'trad-02',
    category: 'Traditional (Photo & Video)',
    title: 'Sacred Rituals Film',
    subtitle: 'Multi-camera ceremony film documenting every traditional blessing in full.',
    type: 'video',
    image: 'https://images.pexels.com/photos/29226150/pexels-photo-29226150/free-photo-of-south-asian-bride-during-pre-wedding-ritual.jpeg?auto=compress&cs=tinysrgb&w=1200',
    poster: 'https://images.pexels.com/photos/29226150/pexels-photo-29226150/free-photo-of-south-asian-bride-during-pre-wedding-ritual.jpeg?auto=compress&cs=tinysrgb&w=1200',
    videoUrl: SAMPLE_VIDEO_URL,
    duration: '1:40',
    featured: false,
    order: 11,
    cameraBody: 'Dual Sony FX3 Rig',
  },
  {
    id: 'trad-03',
    category: 'Traditional (Photo & Video)',
    title: 'Heritage Courtyard Frame',
    subtitle: 'Timeless full-length attire portrait set inside carved sandstone arches.',
    type: 'photo',
    image: 'https://images.pexels.com/photos/27500768/pexels-photo-27500768/free-photo-of-a-bride-in-traditional-indian-attire-posing-for-a-photo.jpeg?auto=compress&cs=tinysrgb&w=1200',
    poster: 'https://images.pexels.com/photos/27500768/pexels-photo-27500768/free-photo-of-a-bride-in-traditional-indian-attire-posing-for-a-photo.jpeg?auto=compress&cs=tinysrgb&w=1200',
    featured: false,
    order: 12,
    cameraBody: 'Fujifilm GFX 100S',
  },

  // 5. Maternity Photography (type: "photo")
  {
    id: 'mat-01',
    category: 'Maternity Photography',
    title: 'Morning Light & Grace',
    subtitle: 'Soft natural window portraits celebrating a quiet new chapter.',
    type: 'photo',
    image: 'https://images.pexels.com/photos/20770621/pexels-photo-20770621.jpeg?auto=compress&cs=tinysrgb&w=1200',
    poster: 'https://images.pexels.com/photos/20770621/pexels-photo-20770621.jpeg?auto=compress&cs=tinysrgb&w=1200',
    featured: true,
    order: 13,
    cameraBody: 'Sony A7R V · 85mm',
  },
  {
    id: 'mat-02',
    category: 'Maternity Photography',
    title: 'Meadow Expectancy',
    subtitle: 'Breezy outdoor golden-hour session framed amid warm tall grasses.',
    type: 'photo',
    image: 'https://images.pexels.com/photos/8043211/pexels-photo-8043211.jpeg?auto=compress&cs=tinysrgb&w=1200',
    poster: 'https://images.pexels.com/photos/8043211/pexels-photo-8043211.jpeg?auto=compress&cs=tinysrgb&w=1200',
    featured: false,
    order: 14,
    cameraBody: 'Canon R6 II · 50mm',
  },
  {
    id: 'mat-03',
    category: 'Maternity Photography',
    title: 'Crimson Studio Drape',
    subtitle: 'Sculpted studio lighting tailored for fine-art maternity keepsakes.',
    type: 'photo',
    image: 'https://images.pexels.com/photos/25470070/pexels-photo-25470070.jpeg?auto=compress&cs=tinysrgb&w=1200',
    poster: 'https://images.pexels.com/photos/25470070/pexels-photo-25470070.jpeg?auto=compress&cs=tinysrgb&w=1200',
    featured: false,
    order: 15,
    cameraBody: 'Profoto Studio · 85mm',
  },

  // 6. Baby Photoshoot (type: "photo")
  {
    id: 'baby-01',
    category: 'Baby Photoshoot',
    title: 'First Peaceful Slumber',
    subtitle: 'Gentle, baby-safe studio setup using breathable knit wraps and warm light.',
    type: 'photo',
    image: 'https://images.pexels.com/photos/4005590/pexels-photo-4005590.jpeg?auto=compress&cs=tinysrgb&w=1200',
    poster: 'https://images.pexels.com/photos/4005590/pexels-photo-4005590.jpeg?auto=compress&cs=tinysrgb&w=1200',
    featured: true,
    order: 16,
    cameraBody: 'Canon EOS R5 · 50mm Macro',
  },
  {
    id: 'baby-02',
    category: 'Baby Photoshoot',
    title: 'Cozy Knit Keepsake',
    subtitle: 'Tiny milestone portraits styled in soft pastel tones and organic textures.',
    type: 'photo',
    image: 'https://images.pexels.com/photos/31036228/pexels-photo-31036228/free-photo-of-adorable-sleeping-baby-in-knit-hat-and-swaddle.jpeg?auto=compress&cs=tinysrgb&w=1200',
    poster: 'https://images.pexels.com/photos/31036228/pexels-photo-31036228/free-photo-of-adorable-sleeping-baby-in-knit-hat-and-swaddle.jpeg?auto=compress&cs=tinysrgb&w=1200',
    featured: false,
    order: 17,
    cameraBody: 'Sony A7 IV · 35mm',
  },
  {
    id: 'baby-03',
    category: 'Baby Photoshoot',
    title: 'Sage Swaddle Portrait',
    subtitle: 'Calm newborn storytelling designed for heirloom nursery prints.',
    type: 'photo',
    image: 'https://images.pexels.com/photos/32413034/pexels-photo-32413034/free-photo-of-peaceful-newborn-baby-in-green-knit-wrap.jpeg?auto=compress&cs=tinysrgb&w=1200',
    poster: 'https://images.pexels.com/photos/32413034/pexels-photo-32413034/free-photo-of-peaceful-newborn-baby-in-green-knit-wrap.jpeg?auto=compress&cs=tinysrgb&w=1200',
    featured: false,
    order: 18,
    cameraBody: 'Nikon Z8 · 50mm',
  },

  // 7. Fashion Photography (type: "photo")
  {
    id: 'fashion-01',
    category: 'Fashion Photography',
    title: 'Editorial Silhouette',
    subtitle: 'Clean high-fashion lookbook framing with crisp directional studio contrast.',
    type: 'photo',
    image: 'https://images.pexels.com/photos/11844304/pexels-photo-11844304.jpeg?auto=compress&cs=tinysrgb&w=1200',
    poster: 'https://images.pexels.com/photos/11844304/pexels-photo-11844304.jpeg?auto=compress&cs=tinysrgb&w=1200',
    featured: true,
    order: 19,
    cameraBody: 'Fujifilm GFX 100 · 80mm',
  },
  {
    id: 'fashion-02',
    category: 'Fashion Photography',
    title: 'Atelier Runway Frame',
    subtitle: 'Designer capsule campaign capturing fabric drape and confident posture.',
    type: 'photo',
    image: 'https://images.pexels.com/photos/19590840/pexels-photo-19590840.jpeg?auto=compress&cs=tinysrgb&w=1200',
    poster: 'https://images.pexels.com/photos/19590840/pexels-photo-19590840.jpeg?auto=compress&cs=tinysrgb&w=1200',
    featured: false,
    order: 20,
    cameraBody: 'Sony A1 · 70-200mm GM',
  },
  {
    id: 'fashion-03',
    category: 'Fashion Photography',
    title: 'Amber Light Study',
    subtitle: 'Magazine-grade beauty and couture portraiture on warm seamless tones.',
    type: 'photo',
    image: 'https://images.pexels.com/photos/16534348/pexels-photo-16534348.jpeg?auto=compress&cs=tinysrgb&w=1200',
    poster: 'https://images.pexels.com/photos/16534348/pexels-photo-16534348.jpeg?auto=compress&cs=tinysrgb&w=1200',
    featured: false,
    order: 21,
    cameraBody: 'Canon R5 · 85mm f/1.2',
  },

  // 8. Product Photography (type: "photo")
  {
    id: 'prod-01',
    category: 'Product Photography',
    title: 'Botanical Fragrance Glass',
    subtitle: 'Specular highlights and luxury bottle styling for beauty & skincare launches.',
    type: 'photo',
    image: 'https://images.pexels.com/photos/15097440/pexels-photo-15097440/free-photo-of-luxury-fragrances-in-glass-bottles.jpeg?auto=compress&cs=tinysrgb&w=1200',
    poster: 'https://images.pexels.com/photos/15097440/pexels-photo-15097440/free-photo-of-luxury-fragrances-in-glass-bottles.jpeg?auto=compress&cs=tinysrgb&w=1200',
    featured: true,
    order: 22,
    cameraBody: 'Sony A7R V · 90mm Macro',
  },
  {
    id: 'prod-02',
    category: 'Product Photography',
    title: 'Objects in Afternoon Light',
    subtitle: 'Tactile lifestyle tabletop compositions built for D2C storefront hero banners.',
    type: 'photo',
    image: 'https://images.pexels.com/photos/3225517/pexels-photo-3225517.jpeg?auto=compress&cs=tinysrgb&w=1200',
    poster: 'https://images.pexels.com/photos/3225517/pexels-photo-3225517.jpeg?auto=compress&cs=tinysrgb&w=1200',
    featured: false,
    order: 23,
    cameraBody: 'Canon R5 · 50mm',
  },
  {
    id: 'prod-03',
    category: 'Product Photography',
    title: 'Minimal Craft Study',
    subtitle: 'Editorial color blocking and crisp detail shots for modern consumer goods.',
    type: 'photo',
    image: 'https://images.pexels.com/photos/3225518/pexels-photo-3225518.jpeg?auto=compress&cs=tinysrgb&w=1200',
    poster: 'https://images.pexels.com/photos/3225518/pexels-photo-3225518.jpeg?auto=compress&cs=tinysrgb&w=1200',
    featured: false,
    order: 24,
    cameraBody: 'Studio Tethered Capture',
  },

  // 9. LED Wall on Rent (type: "rental")
  {
    id: 'led-01',
    category: 'LED Wall on Rent',
    title: 'P2.9 Main Stage LED Backdrop',
    subtitle: 'High-brightness modular stage LED wall for sangeet nights, concerts, and corporate keynotes.',
    type: 'rental',
    image: 'https://images.pexels.com/photos/7081216/pexels-photo-7081216.jpeg?auto=compress&cs=tinysrgb&w=1200',
    poster: 'https://images.pexels.com/photos/7081216/pexels-photo-7081216.jpeg?auto=compress&cs=tinysrgb&w=1200',
    featured: true,
    order: 25,
    cameraBody: 'P2.9 Indoor / P3.9 Outdoor',
  },
  {
    id: 'led-02',
    category: 'LED Wall on Rent',
    title: 'Wedding Reception Wide Screen',
    subtitle: 'Seamless curved or flat widescreen LED panels with live camera relay & operator crew.',
    type: 'rental',
    image: 'https://images.pexels.com/photos/12111225/pexels-photo-12111225.jpeg?auto=compress&cs=tinysrgb&w=1200',
    poster: 'https://images.pexels.com/photos/12111225/pexels-photo-12111225.jpeg?auto=compress&cs=tinysrgb&w=1200',
    featured: false,
    order: 26,
    cameraBody: 'Custom Sizes · Full Setup',
  },
  {
    id: 'led-03',
    category: 'LED Wall on Rent',
    title: 'Live Concert & DJ Visual Array',
    subtitle: '4K processor-driven concert LED rigging synchronized with dynamic stage lighting.',
    type: 'rental',
    image: 'https://images.pexels.com/photos/12787862/pexels-photo-12787862.jpeg?auto=compress&cs=tinysrgb&w=1200',
    poster: 'https://images.pexels.com/photos/12787862/pexels-photo-12787862.jpeg?auto=compress&cs=tinysrgb&w=1200',
    featured: false,
    order: 27,
    cameraBody: 'Novastar 4K Controller',
  },

  // 10. Drone on Rent (type: "rental")
  {
    id: 'drone-01',
    category: 'Drone on Rent',
    title: '4K Cinema Aerial Unit',
    subtitle: 'Licensed pilot & stabilized 4K aerial rig for grand venue reveals and baraat processions.',
    type: 'rental',
    image: 'https://images.pexels.com/photos/3823555/pexels-photo-3823555/free-photo-of-a-sleek-white-drone-flying-under-a-clear-blue-sky-capturing-aerial-views.jpeg?auto=compress&cs=tinysrgb&w=1200',
    poster: 'https://images.pexels.com/photos/3823555/pexels-photo-3823555/free-photo-of-a-sleek-white-drone-flying-under-a-clear-blue-sky-capturing-aerial-views.jpeg?auto=compress&cs=tinysrgb&w=1200',
    featured: true,
    order: 28,
    cameraBody: 'DJI Mavic 3 Cine · 5.1K',
  },
  {
    id: 'drone-02',
    category: 'Drone on Rent',
    title: 'Night Event & Festival Drone',
    subtitle: 'Low-light aerial coverage with dual-operator framing for outdoor receptions and shows.',
    type: 'rental',
    image: 'https://images.pexels.com/photos/1574480/pexels-photo-1574480.jpeg?auto=compress&cs=tinysrgb&w=1200',
    poster: 'https://images.pexels.com/photos/1574480/pexels-photo-1574480.jpeg?auto=compress&cs=tinysrgb&w=1200',
    featured: false,
    order: 29,
    cameraBody: 'DJI Inspire · Dual Pilot',
  },
  {
    id: 'drone-03',
    category: 'Drone on Rent',
    title: 'FPV & Dynamic Tracking Rig',
    subtitle: 'Close-proximity indoor/outdoor FPV flythroughs for pre-weddings and brand reels.',
    type: 'rental',
    image: 'https://images.pexels.com/photos/1336211/pexels-photo-1336211.jpeg?auto=compress&cs=tinysrgb&w=1200',
    poster: 'https://images.pexels.com/photos/1336211/pexels-photo-1336211.jpeg?auto=compress&cs=tinysrgb&w=1200',
    featured: false,
    order: 30,
    cameraBody: 'Cinewhoop FPV 4K',
  },
];

function mapLegacyCategory(category: string): SpecificPortfolioCategory {
  if ((PORTFOLIO_CATEGORIES as readonly string[]).includes(category) && category !== 'All') {
    return category as SpecificPortfolioCategory;
  }
  switch (category) {
    case 'Weddings':
      return 'Wedding Photography';
    case 'Portraits':
      return 'Fashion Photography';
    case 'Products':
      return 'Product Photography';
    case 'Corporate':
      return 'Candid (Photo & Video)';
    default:
      return 'Wedding Photography';
  }
}

export function mapGalleryItemToPortfolioEntry(
  item: GalleryItem | LocalGalleryItem,
  order: number,
): PortfolioGalleryEntry {
  const mappedCategory = mapLegacyCategory(item.category);
  const isRental =
    item.format === 'Rental Equipment' ||
    mappedCategory === 'LED Wall on Rent' ||
    mappedCategory === 'Drone on Rent';
  const isVideo = item.format === 'Cinema Motion Reel';
  const starterVideo = STARTER_VIDEO_META[item.id];
  const isDirectVideoUrl = /^(data:video\/)|(.*\.(mp4|webm|mov|m4v|ogv|ogg)(\?.*)?$)/i.test(item.mediaUrl);

  const videoFile = isVideo || isDirectVideoUrl
    ? isDirectVideoUrl
      ? item.mediaUrl
      : starterVideo?.videoUrl ?? SAMPLE_VIDEO_URL
    : undefined;
  const poster = isDirectVideoUrl ? '' : item.mediaUrl;

  return {
    id: item.id,
    category: mappedCategory,
    title: item.title,
    subtitle: item.description || `${mappedCategory} studio showcase`,
    type: isRental ? 'rental' : isVideo || isDirectVideoUrl ? 'video' : 'photo',
    image: poster,
    videoUrl: videoFile,
    poster,
    featured: true,
    order,
    duration: isVideo || isDirectVideoUrl ? starterVideo?.duration ?? 'REEL' : undefined,
    cameraBody: item.cameraBody ?? null,
    isLocal: 'isLocal' in item && item.isLocal,
  };
}
