import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import {
  ArrowRight,
  ArrowUpRight,
  Aperture,
  Camera,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Gem,
  Heart,
  Mail,
  MapPin,
  Phone,
  Play,
  X,
} from 'lucide-react';
import { FaFacebookF, FaInstagram, FaWhatsapp, FaYoutube } from 'react-icons/fa';
import {
  getListGalleryQueryKey,
  getListWeddingBookingsQueryKey,
  useCreateWeddingBooking,
  useListGallery,
  type GalleryItem,
  type WeddingBookingInput,
} from '@workspace/api-client-react';
import { getLocalPhotos, subscribeLocalPhotos, type LocalGalleryItem } from '../localGallery';
import {
  DEFAULT_HERO_SLIDES,
  getHeroSlides,
  subscribeHeroSlides,
  type HeroSlide,
} from '../heroSlides';
import { notifyRealtimeSync, subscribeRealtimeSync } from '../realtimeSync';
import {
  PORTFOLIO_CATEGORIES,
  PORTFOLIO_GALLERY_ITEMS,
  mapGalleryItemToPortfolioEntry,
  type PortfolioCategory,
  type PortfolioGalleryEntry,
} from '../data/portfolioGallery';
import { SiteHeader } from '../components/SiteHeader';
import { SiteFooter } from '../components/SiteFooter';
import { usePageSeo } from '../lib/seoHead';
import '../studio.css';
import '../journal.css';

const studioPhone = '9301455577';
const studioPhoneLink = '9301455577';
const whatsappUrl = 'https://wa.me/919301455577';
const studioEmail = 'urbanstudiojbp@gmail.com';
const instagramUrl = 'https://www.instagram.com/the_bridestudio?fqnt=MW5zeGp4YjM4a2V3YQ==';
const facebookUrl = 'https://www.facebook.com/share/1NQzGh53b8/';
const youtubeUrl = 'https://youtube.com/@guptastudio.?si=nHJCFWGqU5-7n-7K';
const urbanStudioMapUrl = 'https://maps.app.goo.gl/fua9hFn5q67YVhLi8';
const guptaStudioMapUrl = 'https://maps.app.goo.gl/FMnA2xDqLbD4DD6e9';

const studioServicesList = [
  {
    no: '01',
    title: 'Wedding Photography',
    description: 'Weddings, traditions, family moments, and unforgettable celebrations.',
    accent: 'coral',
  },
  {
    no: '02',
    title: 'Pre-Wedding Shoots & Cinematic Videos',
    description: 'Creative pre-wedding photography and cinematic couple films.',
    accent: 'yellow',
  },
  {
    no: '03',
    title: 'Candid Photography & Cinematic Videography',
    description: 'Natural expressions and spontaneous moments in photo & film.',
    accent: 'teal',
  },
  {
    no: '04',
    title: 'Traditional Photography & Videography',
    description: 'Complete coverage of ceremonies, rituals, and family portraits.',
    accent: 'coral',
  },
  {
    no: '05',
    title: 'LED Wall on Rent',
    description: 'Event LED walls (contact studio for sizes & availability).',
    accent: 'yellow',
  },
  {
    no: '06',
    title: 'Drone on Rent',
    description: 'Aerial event & film drone coverage (subject to permissions).',
    accent: 'teal',
  },
  {
    no: '07',
    title: 'Maternity Photography',
    description: 'Graceful portraits celebrating the journey to parenthood.',
    accent: 'coral',
  },
  {
    no: '08',
    title: 'Baby Photoshoot',
    description: 'Sweet early milestones and precious newborn expressions.',
    accent: 'yellow',
  },
  {
    no: '09',
    title: 'Fashion Photography',
    description: 'Polished fashion portfolios and personal branding visuals.',
    accent: 'teal',
  },
  {
    no: '10',
    title: 'Product Photography',
    description: 'Clear, appealing visuals showcasing product details.',
    accent: 'coral',
  },
] as const;

const bookingServices = [
  { value: 'wedding', label: 'Wedding Photography' },
  { value: 'pre_wedding', label: 'Pre-Wedding & Cinematic Video' },
  { value: 'candid', label: 'Candid (Photo & Video)' },
  { value: 'traditional', label: 'Traditional (Photo & Video)' },
  { value: 'maternity', label: 'Maternity Photography' },
  { value: 'baby', label: 'Baby Photoshoot' },
  { value: 'fashion', label: 'Fashion Photography' },
  { value: 'product', label: 'Product Photography' },
  { value: 'led_wall', label: 'LED Wall on Rent' },
  { value: 'drone', label: 'Drone on Rent' },
] as const;

type BookingService = (typeof bookingServices)[number]['value'];

function mapBookingServiceType(selected: BookingService[]): WeddingBookingInput['service'] {
  const hasVideo = selected.some((item) => item === 'pre_wedding' || item === 'candid' || item === 'traditional');
  const hasPhoto = selected.some((item) => item !== 'pre_wedding');
  if (hasVideo && hasPhoto) return 'Both Photography and Films';
  if (hasVideo) return 'Films';
  return 'Photography';
}

function HeroCarousel({ slides }: { slides: HeroSlide[] }) {
  const activeSlides = slides.length > 0 ? slides : DEFAULT_HERO_SLIDES;
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [pageVisible, setPageVisible] = useState(true);

  const safeIndex = activeIndex % activeSlides.length;

  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const updatePreference = () => setReducedMotion(preference.matches);
    const updateVisibility = () => setPageVisible(!document.hidden);
    updatePreference();
    updateVisibility();
    preference.addEventListener('change', updatePreference);
    document.addEventListener('visibilitychange', updateVisibility);
    return () => {
      preference.removeEventListener('change', updatePreference);
      document.removeEventListener('visibilitychange', updateVisibility);
    };
  }, []);

  useEffect(() => {
    if (reducedMotion || paused || !pageVisible || activeSlides.length <= 1) return;
    const timer = window.setInterval(() => {
      setActiveIndex((current) => (current + 1) % activeSlides.length);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [activeIndex, activeSlides.length, pageVisible, paused, reducedMotion]);

  function moveSlide(direction: number) {
    setActiveIndex((current) => (current + direction + activeSlides.length) % activeSlides.length);
  }

  return (
    <div
      className="hero-art"
      role="region"
      aria-roledescription="carousel"
      aria-label="Featured studio photographs"
      tabIndex={0}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setPaused(false);
      }}
      onKeyDown={(event) => {
        if (event.key === 'ArrowLeft') moveSlide(-1);
        if (event.key === 'ArrowRight') moveSlide(1);
      }}
    >
      <div className="hero-photo-outer">
        <div className="hero-photo">
          <div className="hero-slides" aria-live="polite">
            {activeSlides.map((slide, index) => (
              <img
                key={slide.id}
                className={`hero-slide-image ${index === safeIndex ? 'is-active' : ''}`}
                src={slide.src}
                alt={index === safeIndex ? slide.alt : ''}
                aria-hidden={index !== safeIndex}
                loading="eager"
                decoding="async"
              />
            ))}
          </div>
          <div className="photo-overlay" aria-hidden="true" />
          <span className="hero-script-note">
            Moments
            <br />
            worth remembering
          </span>
        </div>
        <div className="hero-carousel-controls" aria-label="Carousel controls">
          <button type="button" onClick={() => moveSlide(-1)} aria-label="Previous featured photo">
            <ChevronLeft size={18} strokeWidth={2.6} />
          </button>
          <span className="hero-carousel-count" aria-hidden="true">
            {String(safeIndex + 1).padStart(2, '0')} / {String(activeSlides.length).padStart(2, '0')}
          </span>
          <button type="button" onClick={() => moveSlide(1)} aria-label="Next featured photo">
            <ChevronRight size={18} strokeWidth={2.6} />
          </button>
        </div>
      </div>
    </div>
  );
}

function GallerySkeleton() {
  return (
    <div className="gallery-skeleton-grid" aria-label="Loading photographs">
      {[0, 1, 2].map((i) => (
        <div className="gallery-skeleton" key={i} />
      ))}
    </div>
  );
}

export default function Home() {
  const queryClient = useQueryClient();
  const galleryQuery = useListGallery({
    query: {
      queryKey: getListGalleryQueryKey(),
      refetchOnWindowFocus: true,
      refetchInterval: 10000,
    },
  });
  const [localPhotos, setLocalPhotos] = useState<LocalGalleryItem[]>(() => getLocalPhotos());
  const [heroSlides, setHeroSlides] = useState<HeroSlide[]>(() => getHeroSlides());
  const [selectedPhotoIndex, setSelectedPhotoIndex] = useState<number | null>(null);
  const [activeCategory, setActiveCategory] = useState<PortfolioCategory>('All');

  usePageSeo({
    title: 'Urban Studio — Photography & Videography Studio in Jabalpur',
    description:
      'Urban Studio in Jabalpur — 25-year studio legacy led by Sunil Gupta (30 years photography experience). Weddings, pre-wedding films, candid, traditional, maternity, baby, fashion, product photography, LED wall & drone rentals.',
    canonicalPath: '/',
    ogType: 'website',
  });

  useEffect(() => subscribeLocalPhotos((photos) => setLocalPhotos(photos)), []);
  useEffect(() => subscribeHeroSlides((slides) => setHeroSlides(slides)), []);
  useEffect(
    () =>
      subscribeRealtimeSync((topic) => {
        if (topic === 'gallery') {
          void queryClient.invalidateQueries({ queryKey: getListGalleryQueryKey() });
        }
      }),
    [queryClient],
  );

  const gallery = useMemo<PortfolioGalleryEntry[]>(() => {
    const serverItems = galleryQuery.data;
    const baseEntries = serverItems
      ? serverItems.map((item, idx) => mapGalleryItemToPortfolioEntry(item, idx + 1))
      : [...PORTFOLIO_GALLERY_ITEMS].sort((a, b) => a.order - b.order);
    const localEntries = localPhotos.map((item, idx) =>
      mapGalleryItemToPortfolioEntry(item, -100 + idx),
    );
    return [...localEntries, ...baseEntries];
  }, [localPhotos, galleryQuery.data]);

  const categoryCounts = useMemo(() => {
    const counts = new Map<PortfolioCategory, number>();
    counts.set('All', gallery.length);
    for (const item of gallery) {
      counts.set(item.category, (counts.get(item.category) ?? 0) + 1);
    }
    return counts;
  }, [gallery]);

  const visibleCategories = useMemo(
    () =>
      PORTFOLIO_CATEGORIES.filter((cat) =>
        cat === 'All' ? gallery.length > 0 : (categoryCounts.get(cat) ?? 0) > 0,
      ),
    [categoryCounts, gallery.length],
  );

  const displayGallery = useMemo(() => {
    if (activeCategory === 'All') return gallery;
    return gallery.filter((photo) => photo.category === activeCategory);
  }, [gallery, activeCategory]);

  return (
    <main className="vibrant-home">
      <SiteHeader activePath="/" />

      <section className="hero studio-shell" id="top">
        <div className="hero-copy">
          <div className="eyebrow hero-eyebrow">
            <span className="eyebrow-dot" /> URBAN STUDIO · JABALPUR
          </div>
          <h1>
            Every Moment
            <span>Deserves to Be</span>
            Remembered.
          </h1>
          <p className="hero-description">
            <strong>Timeless weddings, portraits &amp; cinematic films</strong> captured with care and
            creativity.
          </p>
          <p className="hero-subintro">
            <strong>25-year Urban Studio legacy</strong> · Led by <strong>Sunil Gupta (30 years experience)</strong> at{' '}
            <strong>Samdareey Mall, Civic Centre</strong> &amp; <strong>Gupta Studio, Ranjhi, Jabalpur</strong>.
          </p>
          <div className="hero-actions">
            <a className="button button-coral" href="#contact">
              Book Your Photoshoot <ArrowRight size={16} />
            </a>
            <a className="button button-story" href="#work">
              <span className="play-circle">
                <Play size={10} fill="currentColor" />
              </span>{' '}
              Explore Our Work
            </a>
          </div>
          <div className="hero-trust-row">
            <div className="trust-item">
              <span className="trust-icon">
                <Camera size={17} />
              </span>
              <span>
                25-Year Legacy
                <br />
                Urban Studio
              </span>
            </div>
            <div className="trust-item">
              <span className="trust-icon">
                <Gem size={17} />
              </span>
              <span>
                30 Years Experience
                <br />
                Sunil Gupta
              </span>
            </div>
            <div className="trust-item">
              <span className="trust-icon">
                <MapPin size={17} />
              </span>
              <span>
                Civic Centre &amp; Ranjhi
                <br />
                Jabalpur, MP
              </span>
            </div>
          </div>
        </div>
        <HeroCarousel slides={heroSlides} />
      </section>

      <section className="category-ribbon" aria-label="Featured studio categories">
        <div className="studio-shell ribbon-inner">
          <div className="ribbon-tags">
            <span className="ribbon-rule" aria-hidden="true" />
            <a href="#work" onClick={() => setActiveCategory('Wedding Photography')}>
              WEDDINGS
            </a>
            <span className="ribbon-star" aria-hidden="true">
              ✦
            </span>
            <a href="#work" onClick={() => setActiveCategory('Pre-Wedding Cinematic Video')}>
              PRE-WEDDING
            </a>
            <span className="ribbon-star" aria-hidden="true">
              ✦
            </span>
            <a href="#work" onClick={() => setActiveCategory('Candid (Photo & Video)')}>
              CANDID
            </a>
            <span className="ribbon-star" aria-hidden="true">
              ✦
            </span>
            <a href="#work" onClick={() => setActiveCategory('Traditional (Photo & Video)')}>
              TRADITIONAL
            </a>
            <span className="ribbon-star" aria-hidden="true">
              ✦
            </span>
            <a href="#work" onClick={() => setActiveCategory('Maternity Photography')}>
              MATERNITY & BABY
            </a>
            <span className="ribbon-star" aria-hidden="true">
              ✦
            </span>
            <a href="#work" onClick={() => setActiveCategory('Fashion Photography')}>
              FASHION
            </a>
            <span className="ribbon-star" aria-hidden="true">
              ✦
            </span>
            <a href="#work" onClick={() => setActiveCategory('Product Photography')}>
              PRODUCTS
            </a>
            <span className="ribbon-star" aria-hidden="true">
              ✦
            </span>
            <a href="#work" onClick={() => setActiveCategory('LED Wall on Rent')}>
              RENTALS
            </a>
          </div>
          <div className="ribbon-socials">
            <span>Follow Us</span>
            <a className="ribbon-social-btn social-instagram" href={instagramUrl} target="_blank" rel="noreferrer" aria-label="Instagram">
              <FaInstagram size={14} />
            </a>
            <a className="ribbon-social-btn social-facebook" href={facebookUrl} target="_blank" rel="noreferrer" aria-label="Facebook">
              <FaFacebookF size={13} />
            </a>
            <a className="ribbon-social-btn social-youtube" href={youtubeUrl} target="_blank" rel="noreferrer" aria-label="YouTube">
              <FaYoutube size={14} />
            </a>
            <a className="ribbon-social-btn social-whatsapp" href={whatsappUrl} target="_blank" rel="noreferrer" aria-label="WhatsApp">
              <FaWhatsapp size={14} />
            </a>
            <a className="ribbon-social-btn" href={`mailto:${studioEmail}`} aria-label="Email Urban Studio">
              <Mail size={14} />
            </a>
          </div>
        </div>
      </section>

      <section className="work-section studio-shell" id="work">
        <div className="section-heading">
          <div>
            <div className="eyebrow section-kicker">OUR PORTFOLIO</div>
            <h2>
              Explore Our <em>Work</em>
            </h2>
          </div>
          <p>
            Timeless frames. Unforgettable memories. Hover any frame to reveal its full color, or click to
            open full size / play video.
          </p>
        </div>

        {gallery.length === 0 && galleryQuery.isLoading ? (
          <GallerySkeleton />
        ) : gallery.length === 0 ? (
          <div className="gallery-state">
            <div className="state-icon">
              <Aperture size={22} />
            </div>
            <h3>The next story is just around the corner.</h3>
            <p>We’re getting the gallery ready. In the meantime, tell us what you’re dreaming up.</p>
            <a className="button button-outline" href="#contact">
              Ask about a session <ArrowRight size={15} />
            </a>
          </div>
        ) : (
          <>
            {visibleCategories.length > 1 && (
              <div className="category-row" role="tablist" aria-label="Gallery categories">
                {visibleCategories.map((category) => {
                  const count = categoryCounts.get(category) ?? 0;
                  return (
                    <button
                      type="button"
                      role="tab"
                      aria-selected={activeCategory === category}
                      className={`category-pill ${activeCategory === category ? 'category-pill-active' : ''}`}
                      key={category}
                      onClick={() => {
                        setActiveCategory(category);
                        setSelectedPhotoIndex(null);
                      }}
                    >
                      {category} ({count})
                    </button>
                  );
                })}
              </div>
            )}
            <div className="portfolio-grid" key={activeCategory} data-testid="gallery-grid">
              {displayGallery.map((photo, index) => (
                <GalleryCard
                  photo={photo}
                  index={index}
                  key={photo.id}
                  onClick={() => setSelectedPhotoIndex(index)}
                />
              ))}
            </div>
          </>
        )}

        <div className="gallery-footnote">
          <span>01 — THE GALLERY</span>
          <span>Hover for true color · Click to expand or play.</span>
        </div>
      </section>

      <section className="about-section" id="about">
        <div className="studio-shell about-layout">
          <div className="about-portrait-stage">
            <div className="about-portrait-card">
              <img
                src="/about-studio.jpg"
                alt="Urban Studio — Sunil Gupta, Photographer & Owner"
                loading="lazy"
                decoding="async"
              />
            </div>
            <div className="about-booking-badge">
              <div className="about-booking-status">
                <span className="about-status-dot" aria-hidden="true" /> URBAN STUDIO · JABALPUR
              </div>
              <strong>25-Year Studio Legacy</strong>
              <p>Led by Sunil Gupta · 30 years of photography experience.</p>
            </div>
          </div>

          <div className="about-copy">
            <div className="eyebrow about-eyebrow">// ABOUT US · URBAN STUDIO</div>
            <h2>
              Stories Captured with <em>Experience and Heart</em>
            </h2>
            <p>
              At <strong>Urban Studio</strong>, photography is about preserving feelings, relationships, and
              moments that last. Established <strong>25 years ago</strong>, we craft meaningful visual stories
              for families across Jabalpur.
            </p>
            <p>
              Led by <strong>Sunil Gupta</strong> with <strong>30 years of photography experience</strong>, we
              blend thoughtful vision and fine detail across weddings, pre-wedding films, maternity, baby,
              fashion, product shoots, and event rentals.
            </p>
            <p>
              Visit us at <strong>Urban Studio, Samdareey Mall, Civic Centre</strong>, or{' '}
              <strong>Gupta Studio, Ranjhi, Jabalpur</strong>.
            </p>

            <div className="about-specs-grid">
              <div>
                <span>URBAN STUDIO</span>
                <strong>25 Years Established</strong>
              </div>
              <div>
                <span>SUNIL GUPTA</span>
                <strong>30 Years Experience</strong>
              </div>
              <div>
                <span>LOCATION 01</span>
                <strong>Civic Centre, Jabalpur</strong>
              </div>
              <div>
                <span>LOCATION 02</span>
                <strong>Gupta Studio, Ranjhi</strong>
              </div>
            </div>

            <div className="about-disciplines">
              <span className="about-disciplines-label">STUDIO SERVICES</span>
              <div className="about-discipline-pills">
                <span>
                  <CheckCircle2 size={14} /> Wedding &amp; Pre-Wedding
                </span>
                <span>
                  <CheckCircle2 size={14} /> Candid &amp; Traditional
                </span>
                <span>
                  <CheckCircle2 size={14} /> Maternity, Baby &amp; Fashion
                </span>
                <span>
                  <CheckCircle2 size={14} /> Product, LED Wall &amp; Drone
                </span>
              </div>
            </div>

            <div className="about-locations-list">
              <a className="about-location-line" href={urbanStudioMapUrl} target="_blank" rel="noreferrer">
                <MapPin size={15} />
                <span>
                  <strong>1. Urban Studio:</strong> Samdareey Mall, Civic Centre, Jabalpur, MP · Open in Maps{' '}
                  <ArrowUpRight size={13} style={{ display: 'inline', verticalAlign: '-2px' }} />
                </span>
              </a>
              <a className="about-location-line" href={guptaStudioMapUrl} target="_blank" rel="noreferrer">
                <MapPin size={15} />
                <span>
                  <strong>2. Gupta Studio:</strong> Ranjhi, Jabalpur, Madhya Pradesh, India · Open in Maps{' '}
                  <ArrowUpRight size={13} style={{ display: 'inline', verticalAlign: '-2px' }} />
                </span>
              </a>
            </div>

            <div className="about-cta-row">
              <a className="button about-btn-primary" href="#contact">
                BOOK YOUR PHOTOSHOOT
              </a>
              <a className="button about-btn-secondary" href="#work">
                EXPLORE OUR WORK <ArrowUpRight size={15} />
              </a>
            </div>
          </div>
        </div>
      </section>

      <section className="services-section" id="experience">
        <div className="studio-shell services-layout">
          <div className="services-intro">
            <div className="eyebrow">SERVICES OFFERED</div>
            <h2>
              Photography &amp; Visual Services for <em>Every Story</em>
            </h2>
            <p>
              Every occasion has its own feeling and every frame has a story to tell. Explore our photography,
              cinematic video, and rental services - thoughtfully offered for celebrations, personal
              milestones, creative projects, and business needs.
            </p>
            <a className="text-cta dark-text-cta" href="#contact">
              Book Your Photoshoot <ArrowRight size={16} />
            </a>
          </div>
          <div className="service-list service-list-grid">
            {studioServicesList.map((service) => (
              <article className="service-item" key={service.no}>
                <span className="service-number">{service.no}</span>
                <div>
                  <div className="service-title-line">
                    <h3>{service.title}</h3>
                    <span className={`service-orb ${service.accent}-orb`}>
                      {service.accent === 'coral' ? (
                        <Heart size={18} />
                      ) : service.accent === 'yellow' ? (
                        <Aperture size={18} />
                      ) : (
                        <Camera size={17} />
                      )}
                    </span>
                  </div>
                  <p>{service.description}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="testimonial-section studio-shell" id="kind-words">
        <div className="testimonial-top">
          <div className="eyebrow">OUR PHILOSOPHY</div>
          <span className="testimonial-index">JABALPUR · 25 YEARS OF URBAN STUDIO</span>
        </div>
        <blockquote>
          Your Moments. Our Frames. <em>Memories for a Lifetime.</em>
        </blockquote>
        <div className="quote-credit">
          <span className="quote-avatar">
            <Aperture size={18} />
          </span>
          <span>
            <b>Urban Studio</b>
            <small>Led by Sunil Gupta · 30 years of photography experience in Jabalpur.</small>
          </span>
        </div>
        <a className="testimonial-cta" href="#contact">
          Plan your session with Urban Studio <ArrowRight size={15} />
        </a>
        <span className="quote-decoration" aria-hidden="true">
          “
        </span>
      </section>

      <section className="contact-section" id="contact">
        <div className="contact-inner studio-shell">
          <div className="contact-copy">
            <div className="eyebrow">CONTACT URBAN STUDIO</div>
            <h2>
              Let’s Create Something <em>Worth Remembering</em>
            </h2>
            <p>
              Have a celebration coming up, a photoshoot in mind, or a project you would like to discuss? Get
              in touch with Urban Studio. We would be happy to hear your ideas and help you plan the right
              photography or videography service.
            </p>
            <p className="booking-intro">
              Call {studioPhone}, email {studioEmail}, or send your enquiry below.
            </p>
          </div>
          <BookingRequestForm />
          <nav className="contact-methods" aria-label="Contact Urban Studio and follow on social media">
            <a className="contact-method method-call" href={`tel:${studioPhoneLink}`}>
              <span className="contact-method-icon icon-call">
                <Phone size={18} />
              </span>
              <span>
                <small>CALL URBAN STUDIO</small>
                <b>{studioPhone}</b>
              </span>
              <ArrowRight size={15} />
            </a>
            <a className="contact-method method-whatsapp" href={whatsappUrl} target="_blank" rel="noreferrer">
              <span className="contact-method-icon icon-whatsapp">
                <FaWhatsapp size={20} />
              </span>
              <span>
                <small>CHAT ON WHATSAPP</small>
                <b>{studioPhone}</b>
              </span>
              <ArrowRight size={15} />
            </a>
            <a className="contact-method method-email" href={`mailto:${studioEmail}`}>
              <span className="contact-method-icon icon-email">
                <Mail size={18} />
              </span>
              <span>
                <small>EMAIL URBAN STUDIO</small>
                <b>{studioEmail}</b>
              </span>
              <ArrowRight size={15} />
            </a>
            <a className="contact-method method-instagram" href={instagramUrl} target="_blank" rel="noreferrer">
              <span className="contact-method-icon icon-instagram">
                <FaInstagram size={19} />
              </span>
              <span>
                <small>INSTAGRAM</small>
                <b>@the_bridestudio</b>
              </span>
              <ArrowRight size={15} />
            </a>
            <a className="contact-method method-facebook" href={facebookUrl} target="_blank" rel="noreferrer">
              <span className="contact-method-icon icon-facebook">
                <FaFacebookF size={18} />
              </span>
              <span>
                <small>FACEBOOK</small>
                <b>Urban Studio</b>
              </span>
              <ArrowRight size={15} />
            </a>
            <a className="contact-method method-youtube" href={youtubeUrl} target="_blank" rel="noreferrer">
              <span className="contact-method-icon icon-youtube">
                <FaYoutube size={19} />
              </span>
              <span>
                <small>YOUTUBE</small>
                <b>@guptastudio</b>
              </span>
              <ArrowRight size={15} />
            </a>
          </nav>

          <div className="contact-locations-grid" aria-label="Studio locations in Jabalpur">
            <a className="contact-location-card" href={urbanStudioMapUrl} target="_blank" rel="noreferrer">
              <span className="contact-method-icon">
                <MapPin size={17} />
              </span>
              <div>
                <small>1. URBAN STUDIO</small>
                <b>Samdareey Mall, Civic Centre, Jabalpur, Madhya Pradesh, India</b>
                <span>Open Urban Studio in Google Maps <ArrowUpRight size={13} /></span>
              </div>
            </a>
            <a className="contact-location-card" href={guptaStudioMapUrl} target="_blank" rel="noreferrer">
              <span className="contact-method-icon">
                <MapPin size={17} />
              </span>
              <div>
                <small>2. GUPTA STUDIO</small>
                <b>Ranjhi, Jabalpur, Madhya Pradesh, India</b>
                <span>Open Gupta Studio in Google Maps <ArrowUpRight size={13} /></span>
              </div>
            </a>
          </div>
        </div>
      </section>

      <SiteFooter />

      {selectedPhotoIndex !== null && displayGallery[selectedPhotoIndex] && (
        <PhotoLightboxModal
          photos={displayGallery}
          currentIndex={selectedPhotoIndex}
          onClose={() => setSelectedPhotoIndex(null)}
          onNavigate={(newIndex) => setSelectedPhotoIndex(newIndex)}
        />
      )}
    </main>
  );
}

function BookingRequestForm() {
  const queryClient = useQueryClient();
  const createBooking = useCreateWeddingBooking();
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');
  const [selectedServices, setSelectedServices] = useState<BookingService[]>(['wedding']);

  function toggleService(service: BookingService) {
    setSelectedServices((current) =>
      current.includes(service) ? current.filter((item) => item !== service) : [...current, service],
    );
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    const form = event.currentTarget;
    const values = new FormData(form);
    const name = String(values.get('name') || '').trim();
    const phone = String(values.get('phone') || '').trim();
    const location = String(values.get('location') || '').trim();

    if (name.length < 2) {
      setError('Please enter your name (at least 2 characters).');
      return;
    }
    if (phone.length < 6) {
      setError('Please enter a valid mobile number.');
      return;
    }
    if (selectedServices.length === 0) {
      setError('Choose at least one session type so we know where to start.');
      return;
    }

    const selectedLabels = bookingServices
      .filter((s) => selectedServices.includes(s.value))
      .map((s) => s.label);

    const payload: WeddingBookingInput = {
      name,
      phone,
      email: `client.${Date.now().toString(36)}@urbanstudio.local`,
      guestCount: 2,
      location: location || 'Not specified · Jabalpur',
      eventDate: new Date().toISOString().split('T')[0],
      service: mapBookingServiceType(selectedServices),
      eventDetails: `Selected services: ${selectedLabels.join(', ')}. Requested via Urban Studio website booking form.`,
    };

    try {
      await createBooking.mutateAsync({ data: payload });
      void queryClient.invalidateQueries({ queryKey: getListWeddingBookingsQueryKey() });
      notifyRealtimeSync('bookings');
      form.reset();
      setSelectedServices(['wedding']);
      setSubmitted(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Your request did not go through. Please try again.');
    }
  }

  if (submitted) {
    return (
      <div className="booking-success" role="status">
        <span className="booking-success-mark">
          <Check size={22} />
        </span>
        <h3>Thanks for reaching out.</h3>
        <p>Your note is with the studio. We’ll call you soon to hear a little more about what you have in mind.</p>
        <button type="button" onClick={() => setSubmitted(false)} data-testid="button-send-another-request">
          Send another request
        </button>
      </div>
    );
  }

  return (
    <form className="booking-form" onSubmit={handleSubmit}>
      <div className="booking-heading">
        <span className="booking-kicker">A GOOD PLACE TO START</span>
        <h3>Let’s plan something lovely</h3>
        <p>
          <span className="required-indicator">*</span> Required. Location is optional.
        </p>
      </div>
      <div className="booking-fields">
        <label htmlFor="booking-name">
          <span className="booking-label-text">
            Name <span className="required-indicator" aria-hidden="true">*</span>
          </span>
          <input
            id="booking-name"
            name="name"
            autoComplete="name"
            required
            minLength={2}
            maxLength={120}
            placeholder="What should we call you?"
            data-testid="input-booking-name"
          />
        </label>
        <label htmlFor="booking-phone">
          <span className="booking-label-text">
            Mobile No. <span className="required-indicator" aria-hidden="true">*</span>
          </span>
          <input
            id="booking-phone"
            name="phone"
            type="tel"
            autoComplete="tel"
            required
            minLength={6}
            maxLength={40}
            placeholder="9301455577"
            data-testid="input-booking-phone"
          />
        </label>
        <label htmlFor="booking-location">
          <span className="booking-label-text">
            Location <span className="optional-label">(optional)</span>
          </span>
          <select
            id="booking-location"
            name="location"
            defaultValue=""
            data-testid="select-booking-location"
          >
            <option value="">Select location (optional)</option>
            <option value="Urban Studio (Civic Centre, Jabalpur)">
              Urban Studio (Civic Centre, Jabalpur)
            </option>
            <option value="Gupta Studio (Ranjhi, Jabalpur)">
              Gupta Studio (Ranjhi, Jabalpur)
            </option>
            <option value="Event Venue / Home (Jabalpur)">
              Event Venue / Home (Jabalpur)
            </option>
            <option value="Destination / Outstation Shoot">
              Destination / Outstation Shoot
            </option>
          </select>
        </label>
      </div>
      <fieldset className="service-options" aria-required="true" aria-describedby="booking-services-hint">
        <legend>
          What would you like to book? <span className="required-indicator" aria-hidden="true">*</span>
        </legend>
        <p className="booking-hint" id="booking-services-hint">
          Choose one or more that feel right.
        </p>
        <div className="service-choice-row">
          {bookingServices.map(({ value, label }, index) => (
            <label
              className={`service-choice ${selectedServices.includes(value)
                ? `service-choice-selected ${index % 2 ? 'service-choice-teal' : 'service-choice-coral'}`
                : ''
                }`}
              key={value}
              data-testid={`booking-service-${value}`}
            >
              <input
                id={`booking-service-${value}`}
                type="checkbox"
                name="services"
                value={value}
                checked={selectedServices.includes(value)}
                onChange={() => toggleService(value)}
              />
              <span className="service-choice-check">
                <Check size={13} />
              </span>
              <span>{label}</span>
            </label>
          ))}
        </div>
      </fieldset>
      {error && (
        <p className="booking-error" role="alert">
          {error}
        </p>
      )}
      <button className="button booking-submit" type="submit" disabled={createBooking.isPending}>
        {createBooking.isPending ? 'Sending your note…' : 'Let’s Connect'}{' '}
        {!createBooking.isPending && <ArrowRight size={16} />}
      </button>
      <p className="booking-footnote">No pressure, just a friendly call to hear about your idea.</p>
    </form>
  );
}

function GalleryCard({
  photo,
  index,
  onClick,
}: {
  photo: PortfolioGalleryEntry;
  index: number;
  onClick: () => void;
}) {
  const [imageLoaded, setImageLoaded] = useState(false);

  return (
    <article
      className={`portfolio-tile tile-${index % 4}`}
      data-testid={`card-gallery-photo-${photo.id}`}
      onClick={onClick}
      role="button"
      tabIndex={0}
      aria-label={`${photo.type === 'video' ? 'Play video' : 'View full picture'}: ${photo.title}`}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onClick();
        }
      }}
    >
      <div className={`portfolio-image ${imageLoaded ? 'is-loaded' : ''}`}>
        {photo.type === 'video' && photo.videoUrl && !photo.poster ? (
          <video
            src={`${photo.videoUrl}#t=0.5`}
            muted
            playsInline
            preload="metadata"
            aria-label={photo.subtitle || photo.title}
            onLoadedData={() => setImageLoaded(true)}
            onError={() => setImageLoaded(true)}
          />
        ) : (
          <img
            src={photo.poster || photo.image}
            alt={photo.subtitle || photo.title}
            loading="lazy"
            decoding="async"
            onLoad={() => setImageLoaded(true)}
          />
        )}
        {photo.type === 'rental' && (
          <span className="tile-rental-chip" aria-label="Equipment rental">
            RENTAL
          </span>
        )}
        {photo.type === 'video' && (
          <span className="tile-video-badge" aria-label={`Video duration ${photo.duration || 'reel'}`}>
            <Play size={11} fill="currentColor" />
            <span>{photo.duration || 'REEL'}</span>
          </span>
        )}
        <span className="tile-open" aria-hidden="true">
          {photo.type === 'video' ? <Play size={15} fill="currentColor" /> : <ExternalLink size={17} />}
        </span>
      </div>
      <div className="tile-meta">
        <div>
          <span>
            {photo.category} · {photo.type === 'video' ? 'Video' : photo.type === 'rental' ? 'Rental' : 'Photo'}
            {photo.isLocal ? ' · Local' : ''}
          </span>
          <h3>{photo.title}</h3>
          {photo.subtitle && <p className="tile-subtitle">{photo.subtitle}</p>}
        </div>
        <span className="tile-index">{String(index + 1).padStart(2, '0')}</span>
      </div>
    </article>
  );
}

function PhotoLightboxModal({
  photos,
  currentIndex,
  onClose,
  onNavigate,
}: {
  photos: PortfolioGalleryEntry[];
  currentIndex: number;
  onClose: () => void;
  onNavigate: (newIndex: number) => void;
}) {
  const photo = photos[currentIndex];
  const [videoFailed, setVideoFailed] = useState(false);

  useEffect(() => {
    setVideoFailed(false);
  }, [photo?.id]);

  useEffect(() => {
    if (!photo) return;
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft') onNavigate((currentIndex - 1 + photos.length) % photos.length);
      if (e.key === 'ArrowRight') onNavigate((currentIndex + 1) % photos.length);
    }
    window.addEventListener('keydown', handleKeyDown);
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = originalOverflow;
    };
  }, [photo, currentIndex, photos.length, onClose, onNavigate]);

  if (!photo) return null;

  const hasMultiple = photos.length > 1;

  return (
    <div
      className="lightbox-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={photo.title}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <header className="lightbox-topbar">
        <span className="lightbox-counter">
          {String(currentIndex + 1).padStart(2, '0')} / {String(photos.length).padStart(2, '0')}
        </span>
        <button
          type="button"
          className="lightbox-close-btn"
          onClick={onClose}
          aria-label="Close full picture view (Escape)"
          title="Close (Esc)"
        >
          <X size={20} />
        </button>
      </header>

      <div
        className="lightbox-stage"
        onClick={(e) => {
          if (e.target === e.currentTarget) onClose();
        }}
      >
        {hasMultiple && (
          <button
            type="button"
            className="lightbox-arrow-btn lightbox-arrow-prev"
            onClick={(e) => {
              e.stopPropagation();
              onNavigate((currentIndex - 1 + photos.length) % photos.length);
            }}
            aria-label="Previous item (Left arrow)"
            title="Previous (Left arrow)"
          >
            <ChevronLeft size={26} />
          </button>
        )}

        <div className="lightbox-media-container" onClick={(e) => e.stopPropagation()}>
          {photo.type === 'video' && photo.videoUrl && !videoFailed ? (
            <video
              key={photo.id}
              src={photo.videoUrl}
              poster={photo.poster || undefined}
              controls
              autoPlay
              playsInline
              className="lightbox-media"
              onError={() => setVideoFailed(true)}
            />
          ) : (
            <img
              src={photo.poster || photo.image}
              alt={photo.subtitle || photo.title}
              className="lightbox-media"
            />
          )}
        </div>

        {hasMultiple && (
          <button
            type="button"
            className="lightbox-arrow-btn lightbox-arrow-next"
            onClick={(e) => {
              e.stopPropagation();
              onNavigate((currentIndex + 1) % photos.length);
            }}
            aria-label="Next item (Right arrow)"
            title="Next (Right arrow)"
          >
            <ChevronRight size={26} />
          </button>
        )}
      </div>

      <footer className="lightbox-caption" onClick={(e) => e.stopPropagation()}>
        <span className="lightbox-caption-tag">
          {photo.category}
          {photo.duration ? ` · ${photo.duration}` : ''}
          {photo.type === 'rental' ? ' · Rental' : ''}
        </span>
        <h2 className="lightbox-caption-title">{photo.title}</h2>
        <div className="lightbox-caption-meta">
          {photo.cameraBody && (
            <span className="lightbox-camera-badge">
              <Camera size={14} /> {photo.cameraBody}
            </span>
          )}
          {photo.subtitle && <span>{photo.subtitle}</span>}
        </div>
        {photo.type === 'rental' && (
          <div className="lightbox-rental-cta-wrap">
            <a
              href={`${whatsappUrl}?text=${encodeURIComponent(
                `Hi Urban Studio, I would like to enquire about ${photo.title} (${photo.category}).`,
              )}`}
              target="_blank"
              rel="noreferrer"
              className="lightbox-whatsapp-cta"
            >
              <FaWhatsapp size={17} /> Enquire on WhatsApp
            </a>
          </div>
        )}
      </footer>
    </div>
  );
}

