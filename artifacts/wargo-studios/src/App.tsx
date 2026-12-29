import { useEffect, useMemo, useState, useRef, type FormEvent, type ChangeEvent } from 'react';
import { Route, Switch, useLocation } from 'wouter';
import { useQueryClient } from '@tanstack/react-query';
import {
  ArrowDownRight,
  ArrowRight,
  Aperture,
  Camera,
  Check,
  ChevronLeft,
  ChevronRight,
  CircleHelp,
  ExternalLink,
  HardDrive,
  ImagePlus,
  Instagram,
  Linkedin,
  LogOut,
  Mail,
  Menu,
  MessageCircle,
  Pencil,
  Phone,
  Plus,
  Save,
  Trash2,
  UploadCloud,
  X,
  Youtube,
} from 'lucide-react';
import {
  getGetAdminSessionQueryKey,
  getListGalleryQueryKey,
  getListWeddingBookingsQueryKey,
  useAdminLogin,
  useAdminLogout,
  useCreateGalleryItem,
  useCreateWeddingBooking,
  useDeleteGalleryItem,
  useGetAdminSession,
  useListGallery,
  useListWeddingBookings,
  useUpdateGalleryItem,
  useUpdateWeddingBookingStatus,
} from '@workspace/api-client-react';
import type {
  GalleryItem,
  GalleryItemInput,
  GalleryItemUpdate,
  WeddingBookingInput,
  WeddingBookingStatus,
} from '@workspace/api-client-react';
import {
  getLocalPhotos,
  saveLocalPhoto,
  deleteLocalPhoto,
  updateLocalPhoto,
  subscribeLocalPhotos,
  compressImageFile,
  type LocalGalleryItem,
} from './localGallery';
import {
  getHeroSlides,
  addHeroSlide,
  deleteHeroSlide,
  resetHeroSlides,
  subscribeHeroSlides,
  type HeroSlide,
} from './heroSlides';
import { notifyRealtimeSync, subscribeRealtimeSync } from './realtimeSync';
import './dashboard.css';
import './retro-overrides.css';
import './booking-vibrant.css';
import Home from './pages/Home';

const imageRoll = [
  'https://images.pexels.com/photos/1858175/pexels-photo-1858175.jpeg?auto=compress&cs=tinysrgb&w=1600',
  'https://images.pexels.com/photos/291759/pexels-photo-291759.jpeg?auto=compress&cs=tinysrgb&w=1600',
  'https://images.pexels.com/photos/3225517/pexels-photo-3225517.jpeg?auto=compress&cs=tinysrgb&w=1600',
  'https://images.pexels.com/photos/3323202/pexels-photo-3323202.jpeg?auto=compress&cs=tinysrgb&w=1600',
  'https://images.pexels.com/photos/3760854/pexels-photo-3760854.jpeg?auto=compress&cs=tinysrgb&w=1600',
  'https://images.pexels.com/photos/1024993/pexels-photo-1024993.jpeg?auto=compress&cs=tinysrgb&w=1600',
  'https://images.pexels.com/photos/3014856/pexels-photo-3014856.jpeg?auto=compress&cs=tinysrgb&w=1600',
  'https://images.pexels.com/photos/3137073/pexels-photo-3137073.jpeg?auto=compress&cs=tinysrgb&w=1600',
  'https://images.pexels.com/photos/1444442/pexels-photo-1444442.jpeg?auto=compress&cs=tinysrgb&w=1600',
  'https://images.pexels.com/photos/1024994/pexels-photo-1024994.jpeg?auto=compress&cs=tinysrgb&w=1600',
  'https://images.pexels.com/photos/3014857/pexels-photo-3014857.jpeg?auto=compress&cs=tinysrgb&w=1600',
  'https://images.pexels.com/photos/3225518/pexels-photo-3225518.jpeg?auto=compress&cs=tinysrgb&w=1600',
];

const categories = [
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
const formats = ['Still Photograph', 'Cinema Motion Reel', 'Rental Equipment'] as const;
const statuses: WeddingBookingStatus[] = ['Pending', 'Contacted', 'Confirmed', 'Completed'];
const vibrantServicesList = [
  'Pre Wedding',
  'Wedding',
  'Corporate',
  'Birthday',
  'Product',
  'Filming',
  'Personal Photoshoot',
] as const;

const galleryBlank: GalleryItemInput = {
  title: '',
  category: 'Wedding Photography',
  format: 'Still Photograph',
  mediaUrl: '',
  cameraBody: '',
  description: '',
};

const bookingBlank: WeddingBookingInput = {
  name: '',
  email: '',
  phone: '',
  guestCount: 2,
  eventDetails: '',
  location: '',
  eventDate: '',
  service: 'Both Photography and Films',
};

const formatDate = (date: string) =>
  date
    ? new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
    : 'Date to be discussed';

const getError = (error: unknown) => {
  const apiMessage = (error as { data?: { error?: string } } | null | undefined)?.data?.error;
  if (typeof apiMessage === 'string' && apiMessage.trim()) return apiMessage;
  return error instanceof Error ? error.message : 'Something went wrong. Please try again.';
};

function Brand({ light = false }: { light?: boolean }) {
  return (
    <a href="/" className={`brand-lockup${light ? ' inverse' : ''}`} aria-label="Urban Studio home">
      <span className="brand-symbol">
        <Aperture size={22} />
      </span>
      <span>
        URBAN<small>STUDIO</small>
      </span>
    </a>
  );
}

function PublicPortfolio() {
  const { data: serverGallery, isLoading, isError, refetch } = useListGallery();
  const createBooking = useCreateWeddingBooking();
  const [heroIndex, setHeroIndex] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeCategory, setActiveCategory] = useState<string>('All');
  const [localPhotos, setLocalPhotos] = useState<LocalGalleryItem[]>(() => getLocalPhotos());

  // Vibrant booking form state
  const [clientName, setClientName] = useState('');
  const [clientPhone, setClientPhone] = useState('');
  const [clientEmail, setClientEmail] = useState('');
  const [selectedServices, setSelectedServices] = useState<string[]>(['Wedding']);
  const [bookingSuccess, setBookingSuccess] = useState(false);
  const [bookingError, setBookingError] = useState('');

  const queryClient = useQueryClient();

  useEffect(() => {
    return subscribeLocalPhotos(photos => {
      setLocalPhotos(photos);
    });
  }, []);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const timer = window.setInterval(() => setHeroIndex(index => (index + 1) % imageRoll.length), 4600);
    return () => window.clearInterval(timer);
  }, []);

  const combinedGallery = useMemo(() => {
    const list: Array<GalleryItem | LocalGalleryItem> = [...localPhotos, ...(serverGallery ?? [])];
    return list;
  }, [serverGallery, localPhotos]);

  const visibleGallery = useMemo(
    () => combinedGallery.filter(item => activeCategory === 'All' || item.category === activeCategory),
    [combinedGallery, activeCategory]
  );

  const toggleService = (srv: string) => {
    setSelectedServices(current =>
      current.includes(srv) ? current.filter(s => s !== srv) : [...current, srv]
    );
  };

  const handleVibrantSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setBookingError('');

    if (!clientName.trim() || !clientPhone.trim()) {
      setBookingError('Please enter your Name and Mobile Number.');
      return;
    }

    if (selectedServices.length === 0) {
      setBookingError('Please select at least one service you would like to book.');
      return;
    }

    const payload: WeddingBookingInput = {
      name: clientName.trim(),
      phone: clientPhone.trim(),
      email: clientEmail.trim() || `client.${Date.now()}@vibrantstudio.local`,
      guestCount: 2,
      location: 'Direct booking inquiry',
      eventDate: new Date().toISOString().split('T')[0],
      service: (selectedServices.join(', ') as any),
      eventDetails: `Selected services: ${selectedServices.join(', ')}. Requested via vibrant booking form.`,
    };

    createBooking.mutate(
      { data: payload },
      {
        onSuccess: () => {
          void queryClient.invalidateQueries({ queryKey: getListWeddingBookingsQueryKey() });
          setBookingSuccess(true);
        },
        onError: err => {
          setBookingError(getError(err));
        },
      }
    );
  };

  return (
    <div className="public-site">
      <header className="site-nav">
        <Brand />
        <button
          className="nav-mobile-toggle"
          aria-label={menuOpen ? 'Close navigation' : 'Open navigation'}
          onClick={() => setMenuOpen(!menuOpen)}
        >
          <Menu size={21} />
        </button>
        <nav className={menuOpen ? 'nav-list open' : 'nav-list'} aria-label="Main navigation">
          <a onClick={() => setMenuOpen(false)} href="#work">
            Gallery
          </a>
          <a onClick={() => setMenuOpen(false)} href="#about">
            About Us
          </a>
          <a onClick={() => setMenuOpen(false)} href="#services">
            Services
          </a>
          <a className="nav-cta" onClick={() => setMenuOpen(false)} href="#enquire">
            Book Now <ArrowRight size={15} />
          </a>
        </nav>
      </header>

      <main>
        {/* HERO SECTION */}
        <section className="hero-wrap" id="top">
          <div className="hero-copy">
            <div className="eyebrow">
              <span className="eyebrow-dot" />
              Independent image-makers · NYC / Paris
            </div>
            <h1>
              Good light.
              <br />
              Real life.
              <br />
              <em>All the color.</em>
            </h1>
            <p>Photographs and films for people who want to remember how it felt—not just how it looked.</p>
            <div className="hero-actions">
              <a className="pill-button coral-button" href="#work">
                View Gallery <ArrowDownRight size={17} />
              </a>
              <span className="hero-note">Weddings · Portraits · Editorial</span>
            </div>
          </div>
          <div className="hero-image-stage">
            <div className="hero-photo-mask">
              <img
                key={heroIndex}
                className="hero-photo"
                src={imageRoll[heroIndex]}
                alt="A candid, sunlit moment from the WARGO archive"
              />
            </div>
            <div className="hero-sticker">
              FEEL
              <br />
              <strong>EVERYTHING</strong>
              <span>WARGO / 01</span>
            </div>
            <div className="hero-caption">
              <span>Selected photo — {String(heroIndex + 1).padStart(2, '0')} / 12</span>
              <span>NYC · PARIS · EVERYWHERE</span>
            </div>
            <div className="hero-pagination" aria-label="Hero image controls">
              <button
                aria-label="Previous photograph"
                onClick={() => setHeroIndex(index => (index + imageRoll.length - 1) % imageRoll.length)}
              >
                <ChevronLeft size={16} />
              </button>
              <span>
                {String(heroIndex + 1).padStart(2, '0')} <i /> 12
              </span>
              <button
                aria-label="Next photograph"
                onClick={() => setHeroIndex(index => (index + 1) % imageRoll.length)}
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
          <div className="hero-tag tag-sun">
            made of
            <br />
            <strong>the moment</strong>
          </div>
        </section>

        {/* STATS STRIP */}
        <section className="stats-strip" aria-label="WARGO at a glance">
          <div className="stat-coral">
            <strong>
              12<span>+</span>
            </strong>
            <small>years of studio craft</small>
          </div>
          <div className="stat-purple">
            <strong>
              450<span>+</span>
            </strong>
            <small>editorial sessions</small>
          </div>
          <div className="stat-teal">
            <strong>
              98.4<span>%</span>
            </strong>
            <small>client satisfaction</small>
          </div>
          <div className="stat-sun">
            <strong>14</strong>
            <small>global photography awards</small>
          </div>
        </section>

        {/* WORK / PHOTO GALLERY */}
        <section className="work-section section-pad" id="work">
          <div className="section-kicker">
            <span>01 / Photo Gallery</span>
            <span>FEATURED WORK</span>
          </div>
          <div className="section-heading">
            <h2>
              Moments with
              <br />
              <em>feeling.</em>
            </h2>
            <p>
              The happy accidents. The held breath. The dance floor after midnight. A collection of the
              moments you never want to forget.
            </p>
          </div>
          <div className="category-row" role="tablist" aria-label="Portfolio categories">
            {['All', ...categories].map(category => (
              <button
                key={category}
                className={activeCategory === category ? 'category-chip active' : 'category-chip'}
                onClick={() => setActiveCategory(category)}
                role="tab"
                aria-selected={activeCategory === category}
              >
                {category}
              </button>
            ))}
          </div>
          {isLoading ? (
            <div className="gallery-skeleton" aria-label="Loading photos">
              <i />
              <i />
              <i />
            </div>
          ) : isError ? (
            <div className="state-card">
              <p>Our gallery is taking a moment to load.</p>
              <button className="text-action" onClick={() => void refetch()}>
                Try again <ArrowRight size={15} />
              </button>
            </div>
          ) : visibleGallery.length ? (
            <div className="portfolio-grid">
              {visibleGallery.map((item, index) => (
                <article className={`portfolio-tile tile-${index % 5}`} key={item.id}>
                  <a className="portfolio-image" href={item.mediaUrl} target="_blank" rel="noreferrer">
                    <img src={item.mediaUrl} loading="lazy" alt={item.description || item.title} />
                    <span className="tile-open">
                      <ExternalLink size={17} />
                    </span>
                  </a>
                  <div className="tile-meta">
                    <div>
                      <span>
                        {item.category} · {item.format === 'Cinema Motion Reel' ? 'Video' : 'Photo'}
                        {'isLocal' in item && item.isLocal && ' · 📁 Local'}
                      </span>
                      <h3>{item.title}</h3>
                    </div>
                    <span className="tile-index">0{index + 1}</span>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="state-card empty-gallery">
              <Camera size={24} />
              <p>No photos in this category yet.</p>
              <span>Please select another category or check back soon.</span>
            </div>
          )}
          <div className="work-footnote">
            <span>Color is a kind of memory.</span>
            <span>New photos added regularly.</span>
          </div>
        </section>

        {/* ABOUT SECTION */}
        <section className="about-section" id="about">
          <div className="about-art">
            <img className="about-photo-primary" src={imageRoll[8]} loading="lazy" alt="An intimate portrait" />
            <img className="about-photo-secondary" src={imageRoll[2]} loading="lazy" alt="An editorial detail" />
            <img className="about-photo-tertiary" src={imageRoll[6]} loading="lazy" alt="A candid moment" />
            <span className="art-doodle">W</span>
            <span className="about-photo-label">Somewhere between the plan and the surprise.</span>
          </div>
          <div className="about-copy">
            <div className="section-kicker">
              <span>02 / About Us</span>
            </div>
            <h2>
              We don’t just
              <br />
              take photos,
              <br />
              we capture <em>feelings.</em>
            </h2>
            <p>
              WARGO is an independent photography and film studio. We make
              room for people to be themselves: laughing too loud, tearing up early, finding each other in a
              crowded room.
            </p>
            <p>
              Our approach is intentional, never stiff. We bring a thoughtful eye, then pay attention to what
              happens when the camera becomes part of the day instead of the point of it.
            </p>
            <a className="text-action" href="#enquire">
              Get in touch with us <ArrowRight size={16} />
            </a>
            <div className="location-stamp">
              <span>NYC</span>
              <i>+</i>
              <span>PARIS</span>
              <small>Two studios · one curious eye</small>
            </div>
          </div>
        </section>

        {/* SERVICES LIST */}
        <section className="services-section section-pad" id="services">
          <div className="section-kicker">
            <span>03 / Our Services</span>
            <span>TAILORED PACKAGES</span>
          </div>
          <div className="services-heading">
            <h2>
              Different events.
              <br />
              <em>Same dedication.</em>
            </h2>
            <p>
              From weddings to commercial shoots, we bring warmth and crisp visual storytelling to every session.
            </p>
          </div>
          <div className="services-list">
            {[
              ['01', 'Weddings', 'For the people, the place, and everything in between.', 'CANDID PHOTOGRAPHY · CINEMA'],
              ['02', 'Portraits', 'A portrait can be a quiet kind of recognition.', 'STUDIO · ON LOCATION'],
              ['03', 'Products', 'Objects with a point of view deserve a world around them.', 'EDITORIAL · CAMPAIGN'],
              ['04', 'Corporate', 'People-first images for teams doing meaningful work.', 'BRAND · CULTURE'],
            ].map(([no, title, copy, note]) => (
              <a className="service-line" href="#enquire" key={no}>
                <span className="service-no">{no}</span>
                <h3>{title}</h3>
                <p>{copy}</p>
                <span className="service-note">{note}</span>
                <ArrowDownRight className="service-arrow" size={21} />
              </a>
            ))}
          </div>
        </section>

        {/* QUOTE BAND */}
        <section className="quote-band">
          <span className="quote-mark">“</span>
          <blockquote>
            They made space for the real day to happen. When we look back, it feels like being there all over
            again.
          </blockquote>
          <div>
            <b>MARGOT & JULES</b>
            <span>Wedding in France</span>
          </div>
          <div className="quote-sun" />
        </section>

        {/* VIBRANT PURPLE BOOKING SYSTEM */}
        <section className="vibrant-booking-wrap" id="enquire">
          <div className="vibrant-booking-header">
            <h2 className="vibrant-booking-title">
              Your story,
              <br />
              <span className="color-pop">in your colors.</span>
            </h2>
            <p className="vibrant-booking-lead">
              Weddings, celebrations, portraits, and the ideas that don’t fit a box. Tell us what you have in
              mind and we’ll take it from there.
            </p>
            <p className="vibrant-booking-sublead">
              Share a name, mobile number, and the kind of session you’re after. We’ll call you back.
            </p>
          </div>

          <div className="vibrant-booking-card">
            <div className="vibrant-card-kicker">A GOOD PLACE TO START</div>
            <h3 className="vibrant-card-title">Let’s plan something lovely</h3>
            <div className="vibrant-card-subtitle">
              <span className="vibrant-req">*</span> Required. Email is optional.
            </div>

            {bookingSuccess ? (
              <div style={{ textAlign: 'center', padding: '32px 16px' }}>
                <span
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    width: '56px',
                    height: '56px',
                    borderRadius: '50%',
                    background: '#10b981',
                    color: '#fff',
                    marginBottom: '14px',
                  }}
                >
                  <Check size={28} />
                </span>
                <div style={{ fontSize: '11px', fontWeight: 800, letterSpacing: '0.14em', color: '#059669', marginBottom: '8px' }}>
                  BOOKING INQUIRY SENT
                </div>
                <h4 style={{ fontSize: '26px', fontWeight: 700, color: '#1e1b4b', margin: '0 0 10px' }}>
                  We’ll call you soon!
                </h4>
                <p style={{ color: '#4b5563', fontSize: '14px', maxWidth: '480px', margin: '0 auto 24px' }}>
                  Thank you! We have received your booking details and our team will give you a friendly call back to
                  discuss everything.
                </p>
                <button
                  type="button"
                  className="vibrant-gradient-btn"
                  style={{ width: 'auto', padding: '12px 32px' }}
                  onClick={() => {
                    setBookingSuccess(false);
                    setClientName('');
                    setClientPhone('');
                    setClientEmail('');
                    setSelectedServices(['Wedding']);
                  }}
                >
                  Book another session <ArrowRight size={16} />
                </button>
              </div>
            ) : (
              <form onSubmit={handleVibrantSubmit}>
                {bookingError && (
                  <div
                    style={{
                      background: '#fee2e2',
                      border: '1px solid #f87171',
                      color: '#b91c1c',
                      borderRadius: '12px',
                      padding: '12px 16px',
                      fontSize: '13px',
                      marginBottom: '20px',
                    }}
                  >
                    {bookingError}
                  </div>
                )}

                <div className="vibrant-form-inputs-row">
                  <div className="vibrant-field-box">
                    <label>
                      Name <span className="vibrant-req">*</span>
                    </label>
                    <input
                      className="vibrant-input-ctrl"
                      type="text"
                      required
                      placeholder="What should we call you?"
                      value={clientName}
                      onChange={e => setClientName(e.target.value)}
                    />
                  </div>
                  <div className="vibrant-field-box">
                    <label>
                      Mobile No. <span className="vibrant-req">*</span>
                    </label>
                    <input
                      className="vibrant-input-ctrl"
                      type="tel"
                      required
                      placeholder="9301455577"
                      value={clientPhone}
                      onChange={e => setClientPhone(e.target.value)}
                    />
                  </div>
                  <div className="vibrant-field-box">
                    <label>
                      Email <span className="opt">(optional)</span>
                    </label>
                    <input
                      className="vibrant-input-ctrl"
                      type="email"
                      placeholder="you@example.com"
                      value={clientEmail}
                      onChange={e => setClientEmail(e.target.value)}
                    />
                  </div>
                </div>

                <div className="vibrant-services-section">
                  <div className="vibrant-services-title">
                    What would you like to book? <span className="vibrant-req">*</span>
                  </div>
                  <div className="vibrant-services-hint">Choose one or more that feel right.</div>
                  <div className="vibrant-services-pill-grid">
                    {vibrantServicesList.map(srv => {
                      const isSelected = selectedServices.includes(srv);
                      return (
                        <button
                          key={srv}
                          type="button"
                          className={`vibrant-service-pill ${isSelected ? 'active' : ''}`}
                          onClick={() => toggleService(srv)}
                        >
                          {srv}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="vibrant-submit-wrap">
                  <button
                    type="submit"
                    className="vibrant-gradient-btn"
                    disabled={createBooking.isPending}
                  >
                    {createBooking.isPending ? 'Connecting…' : (
                      <>
                        Let’s Connect <ArrowRight size={18} />
                      </>
                    )}
                  </button>
                  <div className="vibrant-friendly-note">
                    No pressure, just a friendly call to hear about your idea.
                  </div>
                </div>
              </form>
            )}
          </div>

          {/* 4 Bottom Contact Cards */}
          <div className="vibrant-contact-row">
            <a href="tel:+919244878755" className="vibrant-contact-card">
              <span className="vibrant-contact-icon">
                <Phone size={18} />
              </span>
              <div className="vibrant-contact-info">
                <span className="vibrant-contact-label">CALL THE STUDIO</span>
                <span className="vibrant-contact-value">
                  +91 9244878755 <ArrowRight size={13} />
                </span>
              </div>
            </a>
            <a
              href="https://wa.me/919244878755"
              target="_blank"
              rel="noreferrer"
              className="vibrant-contact-card"
            >
              <span className="vibrant-contact-icon">
                <MessageCircle size={18} />
              </span>
              <div className="vibrant-contact-info">
                <span className="vibrant-contact-label">CHAT ON WHATSAPP</span>
                <span className="vibrant-contact-value">
                  +91 9244878755 <ArrowRight size={13} />
                </span>
              </div>
            </a>
            <a href="mailto:sidhu90989@gmail.com" className="vibrant-contact-card">
              <span className="vibrant-contact-icon">
                <Mail size={18} />
              </span>
              <div className="vibrant-contact-info">
                <span className="vibrant-contact-label">EMAIL THE STUDIO</span>
                <span className="vibrant-contact-value">
                  sidhu90989@gmail.com <ArrowRight size={13} />
                </span>
              </div>
            </a>
            <a
              href="https://instagram.com/uyfuyf"
              target="_blank"
              rel="noreferrer"
              className="vibrant-contact-card"
            >
              <span className="vibrant-contact-icon">
                <Instagram size={18} />
              </span>
              <div className="vibrant-contact-info">
                <span className="vibrant-contact-label">FOLLOW ON INSTAGRAM</span>
                <span className="vibrant-contact-value">
                  @uyfuyf <ArrowRight size={13} />
                </span>
              </div>
            </a>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="footer-main">
          <div>
            <Brand light />
            <p>
              Independent photography & film studio
              <br />
              New York · Paris · Everywhere
            </p>
          </div>
          <div className="footer-links">
            <span>Navigation</span>
            <a href="#work">Gallery</a>
            <a href="#about">About Us</a>
            <a href="#enquire">Book Session</a>
          </div>
          <div className="footer-links">
            <span>Contact</span>
            <a href="mailto:sidhu90989@gmail.com">Email Us</a>
            <a href="https://www.instagram.com/uyfuyf" target="_blank" rel="noreferrer">
              <Instagram size={14} /> Instagram <ExternalLink size={12} />
            </a>
            <a href="https://www.linkedin.com/" target="_blank" rel="noreferrer">
              <Linkedin size={14} /> LinkedIn <ExternalLink size={12} />
            </a>
            <a href="https://www.youtube.com/" target="_blank" rel="noreferrer">
              <Youtube size={14} /> YouTube <ExternalLink size={12} />
            </a>
            <a href="/admin">Admin Login</a>
          </div>
          <div className="footer-note">
            Capturing moments<br />
            that last <em>forever.</em>
          </div>
        </div>
        <div className="footer-bottom">
          <span>© WARGO STUDIOS {new Date().getFullYear()}</span>
          <span>ALL RIGHTS RESERVED</span>
          <a href="#top">BACK TO TOP ↑</a>
        </div>
      </footer>
    </div>
  );
}

function AdminPage() {
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();
  const session = useGetAdminSession({
    query: { queryKey: getGetAdminSessionQueryKey(), retry: false },
  });
  const login = useAdminLogin();
  const logout = useAdminLogout();
  const authenticated = session.data?.authenticated === true;

  const galleryQuery = useListGallery({
    query: {
      enabled: authenticated,
      queryKey: getListGalleryQueryKey(),
      refetchOnWindowFocus: true,
      refetchInterval: authenticated ? 4000 : false,
    },
  });
  const bookingQuery = useListWeddingBookings({
    query: {
      enabled: authenticated,
      queryKey: getListWeddingBookingsQueryKey(),
      refetchOnWindowFocus: true,
      refetchInterval: authenticated ? 4000 : false,
    },
  });

  const createGallery = useCreateGalleryItem();
  const updateGallery = useUpdateGalleryItem();
  const deleteGallery = useDeleteGalleryItem();
  const createBooking = useCreateWeddingBooking();
  const updateStatus = useUpdateWeddingBookingStatus();

  const [password, setPassword] = useState('');
  const [activeTab, setActiveTab] = useState<'overview' | 'gallery' | 'bookings' | 'slides'>('overview');
  const [adminCategoryFilter, setAdminCategoryFilter] = useState<string>('All');
  const [bookingStatusFilter, setBookingStatusFilter] = useState<'All' | WeddingBookingStatus>('All');
  const [bookingSearch, setBookingSearch] = useState('');
  const [galleryForm, setGalleryForm] = useState<GalleryItemInput>(galleryBlank);
  const [editing, setEditing] = useState<GalleryItem | LocalGalleryItem | null>(null);
  const [showPublish, setShowPublish] = useState(false);
  const [weddingForm, setWeddingForm] = useState<WeddingBookingInput>(bookingBlank);
  const [showBookingForm, setShowBookingForm] = useState(false);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');

  // Hero slides state in Admin
  const [heroSlides, setHeroSlides] = useState<HeroSlide[]>(() => getHeroSlides());
  const [showSlideModal, setShowSlideModal] = useState(false);
  const [slideSource, setSlideSource] = useState<'gallery' | 'local' | 'url'>('gallery');
  const [slideSrc, setSlideSrc] = useState('');
  const [slideCaption, setSlideCaption] = useState('');
  const [isSlideCompressing, setIsSlideCompressing] = useState(false);
  const slideFileInputRef = useRef<HTMLInputElement>(null);

  // Device media upload state in Admin (photos & videos)
  const [localPhotos, setLocalPhotos] = useState<LocalGalleryItem[]>(() => getLocalPhotos());
  const [uploadSource, setUploadSource] = useState<'local' | 'url'>('local');
  const [localImagePreview, setLocalImagePreview] = useState<string>('');
  const [localMediaKind, setLocalMediaKind] = useState<'image' | 'video'>('image');
  const [pendingUploadFile, setPendingUploadFile] = useState<File | null>(null);
  const [isCompressing, setIsCompressing] = useState(false);
  const [isUploadingMedia, setIsUploadingMedia] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const isVideoMedia = (url: string) =>
    /^(blob:|data:video\/)/i.test(url) || /\.(mp4|webm|mov|m4v|ogv|ogg)(\?.*)?$/i.test(url);

  const resetLocalMediaSelection = (nextPreview = '', nextKind: 'image' | 'video' = 'image') => {
    setLocalImagePreview(prev => {
      if (prev.startsWith('blob:')) URL.revokeObjectURL(prev);
      return nextPreview;
    });
    setLocalMediaKind(nextKind);
    setPendingUploadFile(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  useEffect(() => {
    return subscribeLocalPhotos(photos => {
      setLocalPhotos(photos);
    });
  }, []);

  useEffect(() => {
    return subscribeHeroSlides(slides => {
      setHeroSlides(slides);
    });
  }, []);

  useEffect(() => {
    if (!authenticated) return;
    return subscribeRealtimeSync(topic => {
      if (topic === 'gallery') {
        void queryClient.invalidateQueries({ queryKey: getListGalleryQueryKey() });
      } else if (topic === 'bookings') {
        void queryClient.invalidateQueries({ queryKey: getListWeddingBookingsQueryKey() });
      }
    });
  }, [authenticated, queryClient]);

  const serverGallery = galleryQuery.data ?? [];
  const allGallery: Array<GalleryItem | LocalGalleryItem> = useMemo(() => {
    return [...localPhotos, ...serverGallery];
  }, [localPhotos, serverGallery]);

  const adminFilteredGallery = useMemo(() => {
    if (adminCategoryFilter === 'All') return allGallery;
    return allGallery.filter(item => item.category === adminCategoryFilter);
  }, [allGallery, adminCategoryFilter]);

  const adminCategoryCounts = useMemo(() => {
    const counts = new Map<string, number>();
    counts.set('All', allGallery.length);
    for (const item of allGallery) {
      counts.set(item.category, (counts.get(item.category) ?? 0) + 1);
    }
    return counts;
  }, [allGallery]);

  const bookings = bookingQuery.data ?? [];
  const pendingCount = bookings.filter(booking => booking.status === 'Pending').length;
  const bookingStatusCounts = useMemo(() => {
    const counts = new Map<'All' | WeddingBookingStatus, number>();
    counts.set('All', bookings.length);
    for (const status of statuses) {
      counts.set(status, 0);
    }
    for (const booking of bookings) {
      counts.set(booking.status, (counts.get(booking.status) ?? 0) + 1);
    }
    return counts;
  }, [bookings]);

  const filteredBookings = useMemo(() => {
    const q = bookingSearch.trim().toLowerCase();
    return bookings.filter(booking => {
      if (bookingStatusFilter !== 'All' && booking.status !== bookingStatusFilter) return false;
      if (!q) return true;
      return (
        booking.name.toLowerCase().includes(q) ||
        booking.phone.toLowerCase().includes(q) ||
        booking.email.toLowerCase().includes(q) ||
        booking.location.toLowerCase().includes(q) ||
        booking.service.toLowerCase().includes(q) ||
        (booking.eventDetails || '').toLowerCase().includes(q)
      );
    });
  }, [bookings, bookingStatusFilter, bookingSearch]);
  const isLoadingData = galleryQuery.isLoading || bookingQuery.isLoading;
  const mutationError = [
    createGallery.error,
    updateGallery.error,
    deleteGallery.error,
    createBooking.error,
    updateStatus.error,
  ].find(Boolean);

  const galleryChanged = () => {
    void queryClient.invalidateQueries({ queryKey: getListGalleryQueryKey() });
    setLocalPhotos(getLocalPhotos());
    notifyRealtimeSync('gallery');
  };

  const bookingsChanged = () => {
    void queryClient.invalidateQueries({ queryKey: getListWeddingBookingsQueryKey() });
    notifyRealtimeSync('bookings');
  };

  const submitLogin = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError('');
    login.mutate(
      { data: { password } },
      {
        onSuccess: () => {
          setPassword('');
          void queryClient.invalidateQueries({ queryKey: getGetAdminSessionQueryKey() });
        },
        onError: err => setError(getError(err)),
      }
    );
  };

  const uploadDeviceFile = async (file: File): Promise<string> => {
    const response = await fetch('/api/uploads', {
      method: 'POST',
      credentials: 'include',
      headers: {
        'Content-Type': file.type || 'application/octet-stream',
        'X-File-Name': encodeURIComponent(file.name),
      },
      body: file,
    });

    if (!response.ok) {
      let message = 'Failed to upload media file to server.';
      try {
        const body = await response.json();
        if (body && typeof body.error === 'string') message = body.error;
      } catch {
        // Use fallback message
      }
      throw new Error(message);
    }

    const result = (await response.json()) as { url: string };
    return result.url.startsWith('http') ? result.url : `${window.location.origin}${result.url}`;
  };

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError('');

    const isVideo =
      file.type.startsWith('video/') || /\.(mp4|webm|mov|m4v|ogv|ogg)$/i.test(file.name);
    const isImage =
      file.type.startsWith('image/') || /\.(jpe?g|png|webp|gif|avif)$/i.test(file.name);

    if (!isVideo && !isImage) {
      setError('Unsupported format. Please select JPG, PNG, WebP, MP4, WebM, or MOV files.');
      return;
    }

    if (isVideo && file.size > 150 * 1024 * 1024) {
      setError('Video file must be under 150 MB.');
      return;
    }

    if (isImage && file.size > 25 * 1024 * 1024) {
      setError('Image file must be under 25 MB.');
      return;
    }

    setIsCompressing(true);
    try {
      if (isVideo) {
        const objectUrl = URL.createObjectURL(file);
        setLocalImagePreview(prev => {
          if (prev.startsWith('blob:')) URL.revokeObjectURL(prev);
          return objectUrl;
        });
        setLocalMediaKind('video');
        setPendingUploadFile(file);
        setGalleryForm(curr => ({
          ...curr,
          mediaUrl: objectUrl,
          format: 'Cinema Motion Reel',
          title: curr.title || file.name.replace(/\.[^/.]+$/, ''),
        }));
      } else {
        const compressedDataUrl = await compressImageFile(file);
        setLocalImagePreview(prev => {
          if (prev.startsWith('blob:')) URL.revokeObjectURL(prev);
          return compressedDataUrl;
        });
        setLocalMediaKind('image');
        setPendingUploadFile(file);
        setGalleryForm(curr => ({
          ...curr,
          mediaUrl: compressedDataUrl,
          format: curr.format === 'Cinema Motion Reel' ? 'Still Photograph' : curr.format,
          title: curr.title || file.name.replace(/\.[^/.]+$/, ''),
        }));
      }
    } catch (err) {
      setError(getError(err));
    } finally {
      setIsCompressing(false);
    }
  };

  const publish = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError('');

    const editingIsLocal = Boolean(editing && 'isLocal' in editing && editing.isLocal);

    // Updating an existing browser-local photo (unless replacing with a video file)
    if (editingIsLocal && editing && 'isLocal' in editing && localMediaKind !== 'video' && !pendingUploadFile) {
      if (!galleryForm.mediaUrl) {
        setError('Please select a photo or video from your computer or device.');
        return;
      }
      try {
        updateLocalPhoto(editing.id, {
          title: galleryForm.title,
          category: galleryForm.category,
          format: galleryForm.format,
          mediaUrl: galleryForm.mediaUrl,
          cameraBody: galleryForm.cameraBody || null,
          description: galleryForm.description,
        });
        setGalleryForm(galleryBlank);
        resetLocalMediaSelection();
        setShowPublish(false);
        setEditing(null);
        setLocalPhotos(getLocalPhotos());
        notifyRealtimeSync('gallery');
        setNotice('Media updated successfully.');
      } catch (err) {
        setError(getError(err));
      }
      return;
    }

    let resolvedMediaUrl = galleryForm.mediaUrl.trim();

    if (uploadSource === 'local') {
      if (pendingUploadFile) {
        setIsUploadingMedia(true);
        try {
          resolvedMediaUrl = await uploadDeviceFile(pendingUploadFile);
        } catch (err) {
          // Allow small images to fall back to browser localStorage if server upload fails
          if (localMediaKind === 'image' && resolvedMediaUrl.startsWith('data:image/') && !editing) {
            try {
              saveLocalPhoto({
                title: galleryForm.title,
                category: galleryForm.category,
                format: galleryForm.format,
                mediaUrl: resolvedMediaUrl,
                cameraBody: galleryForm.cameraBody || null,
                description: galleryForm.description,
              });
              setGalleryForm(galleryBlank);
              resetLocalMediaSelection();
              setShowPublish(false);
              setEditing(null);
              setLocalPhotos(getLocalPhotos());
              notifyRealtimeSync('gallery');
              setNotice('Photo saved to browser local storage.');
            } catch (localErr) {
              setError(getError(localErr));
            }
            setIsUploadingMedia(false);
            return;
          }
          setError(getError(err));
          setIsUploadingMedia(false);
          return;
        }
        setIsUploadingMedia(false);
      } else if (!editing || resolvedMediaUrl.startsWith('blob:') || !resolvedMediaUrl) {
        setError('Please select a photo or video from your computer or device.');
        return;
      }
    }

    if (!resolvedMediaUrl) {
      setError('Please provide a photo/video file or direct URL.');
      return;
    }

    // Standard API server gallery item (supports photos, large videos, rentals)
    const normalizedForm = {
      ...galleryForm,
      title: galleryForm.title.trim(),
      mediaUrl: resolvedMediaUrl,
      description: galleryForm.description.trim(),
    };

    const done = () => {
      if (editingIsLocal && editing) {
        deleteLocalPhoto(editing.id);
      }
      galleryChanged();
      setGalleryForm(galleryBlank);
      resetLocalMediaSelection();
      setShowPublish(false);
      setEditing(null);
      setNotice(editing ? 'Media updated successfully.' : 'Media uploaded to gallery successfully.');
    };

    if (editing && !editingIsLocal) {
      const data: GalleryItemUpdate = {
        ...normalizedForm,
        cameraBody: normalizedForm.cameraBody?.trim() || null,
      };
      updateGallery.mutate({ id: editing.id, data }, { onSuccess: done, onError: err => setError(getError(err)) });
    } else {
      createGallery.mutate(
        {
          data: {
            ...normalizedForm,
            cameraBody: normalizedForm.cameraBody?.trim() || undefined,
          },
        },
        { onSuccess: done, onError: err => setError(getError(err)) }
      );
    }
  };

  const startEdit = (item: GalleryItem | LocalGalleryItem) => {
    setEditing(item);
    setGalleryForm({
      title: item.title,
      category: item.category,
      format: item.format,
      mediaUrl: item.mediaUrl,
      cameraBody: item.cameraBody ?? '',
      description: item.description ?? '',
    });
    if ('isLocal' in item && item.isLocal) {
      setUploadSource('local');
      resetLocalMediaSelection(item.mediaUrl, isVideoMedia(item.mediaUrl) ? 'video' : 'image');
    } else {
      setUploadSource('url');
      resetLocalMediaSelection(item.mediaUrl, isVideoMedia(item.mediaUrl) ? 'video' : 'image');
    }
    setError('');
    setShowPublish(true);
  };

  const removeItem = (item: GalleryItem | LocalGalleryItem) => {
    if (!window.confirm(`Are you sure you want to delete “${item.title}”?`)) return;

    if ('isLocal' in item && item.isLocal) {
      deleteLocalPhoto(item.id);
      setLocalPhotos(getLocalPhotos());
      setNotice('Photo deleted successfully.');
      return;
    }

    deleteGallery.mutate(
      { id: item.id },
      {
        onSuccess: () => {
          galleryChanged();
          setNotice('Photo deleted successfully.');
        },
        onError: err => setError(getError(err)),
      }
    );
  };

  const submitAdminBooking = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError('');
    createBooking.mutate(
      { data: { ...weddingForm, guestCount: Number(weddingForm.guestCount) } },
      {
        onSuccess: () => {
          bookingsChanged();
          setWeddingForm(bookingBlank);
          setBookingStatusFilter('All');
          setBookingSearch('');
          setShowBookingForm(false);
          setNotice('New booking added successfully.');
        },
        onError: err => setError(getError(err)),
      }
    );
  };

  const changeStatus = (id: string, status: WeddingBookingStatus) =>
    updateStatus.mutate(
      { id, data: { status } },
      {
        onSuccess: () => {
          bookingsChanged();
          setNotice(`Booking status updated to ${status}.`);
        },
        onError: err => setError(getError(err)),
      }
    );

  const [deletingBookingId, setDeletingBookingId] = useState<string | null>(null);
  const deleteBooking = async (id: string, name: string) => {
    if (!window.confirm(`Delete booking inquiry from “${name}”?`)) return;
    setError('');
    setDeletingBookingId(id);
    try {
      const response = await fetch(`/api/bookings/${encodeURIComponent(id)}`, {
        method: 'DELETE',
        credentials: 'same-origin',
      });
      if (!response.ok) {
        const body = await response.json().catch(() => ({}));
        throw new Error(body?.error || 'Could not delete booking.');
      }
      bookingsChanged();
      setNotice('Booking inquiry deleted.');
    } catch (err) {
      setError(getError(err));
    } finally {
      setDeletingBookingId(null);
    }
  };

  const handleSlideFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError('');
    setIsSlideCompressing(true);
    try {
      const compressedDataUrl = await compressImageFile(file);
      setSlideSrc(compressedDataUrl);
      setSlideCaption(curr => curr || file.name.replace(/\.[^/.]+$/, ''));
    } catch (err) {
      setError(getError(err));
    } finally {
      setIsSlideCompressing(false);
    }
  };

  const openSlideModal = (mode: 'gallery' | 'local' | 'url') => {
    setSlideSource(mode);
    setSlideSrc('');
    setSlideCaption('');
    setError('');
    setShowSlideModal(true);
  };

  const submitHeroSlide = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError('');
    if (!slideSrc.trim()) {
      setError(
        slideSource === 'gallery'
          ? 'Please select a photo from your gallery.'
          : slideSource === 'local'
          ? 'Please choose a photo from your device.'
          : 'Please enter a valid image URL.'
      );
      return;
    }

    try {
      addHeroSlide({
        src: slideSrc.trim(),
        caption: slideCaption.trim() || 'Studio highlight',
        alt: slideCaption.trim() || 'Featured studio photograph',
      });
      setHeroSlides(getHeroSlides());
      setShowSlideModal(false);
      setSlideSrc('');
      setSlideCaption('');
      setNotice('Photo added to homepage slider!');
    } catch (err) {
      setError(getError(err));
    }
  };

  const removeSlide = (slide: HeroSlide) => {
    if (!window.confirm(`Remove “${slide.caption}” from homepage slider?`)) return;
    deleteHeroSlide(slide.id);
    setHeroSlides(getHeroSlides());
    setNotice('Slide photo removed.');
  };

  const restoreDefaultSlides = () => {
    setHeroSlides(resetHeroSlides());
    setNotice('Default homepage slides restored.');
  };

  const doLogout = () =>
    logout.mutate(undefined, {
      onSuccess: () => {
        queryClient.removeQueries({ queryKey: getListWeddingBookingsQueryKey() });
        void queryClient.invalidateQueries({ queryKey: getGetAdminSessionQueryKey() });
        setLocation('/admin');
      },
      onError: err => setError(getError(err)),
    });

  if (session.isLoading) {
    return (
      <div className="admin-loading">
        <div className="loading-slab" />
        <div className="loading-slab short" />
      </div>
    );
  }

  if (!authenticated) {
    return (
      <main className="admin-login-page">
        <a className="login-back" href="/">
          ← Back to Website
        </a>
        <div className="login-graphic">
          <span className="login-orbit orbit-one" />
          <span className="login-orbit orbit-two" />
          <span className="login-sticker">
            ADMIN
            <br />
            ACCESS
          </span>
          <div className="login-word">
            admin
            <br />
            <em>portal</em>
          </div>
          <span className="login-caption">URBAN STUDIO · JABALPUR</span>
        </div>
        <section className="login-card">
          <Brand />
          <span className="section-kicker">Admin Login</span>
          <h1>
            Welcome <em>back.</em>
          </h1>
          <p>Sign in to manage your photos, customer bookings, and studio settings.</p>
          {error && (
            <div className="form-error" role="alert">
              {error}
            </div>
          )}
          <form onSubmit={submitLogin}>
            <label htmlFor="studio-password">Password</label>
            <input
              autoFocus
              id="studio-password"
              type="password"
              value={password}
              onChange={event => setPassword(event.target.value)}
              required
              minLength={1}
              maxLength={512}
              placeholder="Enter password"
            />
            <button className="pill-button purple-button" disabled={login.isPending}>
              {login.isPending ? 'Signing in…' : 'Sign In to Dashboard'} <ArrowRight size={17} />
            </button>
          </form>
          <span className="login-foot">SECURE ADMIN PORTAL · URBAN STUDIO</span>
        </section>
      </main>
    );
  }

  return (
    <div className="admin-app">
      <aside className="admin-sidebar">
        <Brand />
        <span className="admin-overline">ADMIN PANEL</span>
        <div className="admin-nav-label">Menu</div>
        <nav>
          {(
            [
              ['overview', 'Dashboard'],
              ['gallery', 'Photos'],
              ['bookings', 'Bookings'],
              ['slides', 'Hero Slides'],
            ] as const
          ).map(([tab, label], index) => (
            <button
              key={tab}
              className={activeTab === tab ? 'admin-nav-item selected' : 'admin-nav-item'}
              onClick={() => setActiveTab(tab)}
            >
              <span>0{index + 1}</span>
              {label}
              {tab === 'bookings' && pendingCount > 0 && <i>{pendingCount}</i>}
            </button>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="studio-status">
            <i /> System Online
            <br />
            <small>All services active</small>
          </div>
          <button className="logout-button" onClick={doLogout} disabled={logout.isPending}>
            <LogOut size={16} />
            {logout.isPending ? 'Signing out…' : 'Sign out'}
          </button>
          <a href="/">↗ View Website</a>
        </div>
      </aside>

      <main className="admin-content">
        <header className="admin-topbar">
          <div>
            <span className="admin-topline">STUDIO ADMIN PANEL</span>
            <h1>
              {activeTab === 'overview'
                ? 'Studio Dashboard'
                : activeTab === 'gallery'
                ? 'Photo Gallery'
                : activeTab === 'slides'
                ? 'Homepage Slides'
                : 'Customer Bookings'}
            </h1>
          </div>
          <div className="admin-top-actions">
            <span className="live-pill">
              <i /> ONLINE
            </span>
            <a className="admin-mobile-action" href="/" aria-label="View Website">
              ↗ Site
            </a>
            <button
              type="button"
              className="admin-mobile-action"
              onClick={doLogout}
              disabled={logout.isPending}
              aria-label="Sign out"
            >
              <LogOut size={13} /> Out
            </button>
            <button
              className="small-pill-button"
              onClick={() => {
                setActiveTab('gallery');
                setEditing(null);
                setError('');
                setGalleryForm(galleryBlank);
                setLocalImagePreview('');
                setUploadSource('local');
                setShowPublish(true);
              }}
            >
              <Plus size={15} /> Add Photo
            </button>
          </div>
        </header>

        {error && (
          <div className="admin-alert" role="alert">
            {error}
            <button onClick={() => setError('')} aria-label="Dismiss error">
              <X size={15} />
            </button>
          </div>
        )}
        {mutationError && !error && (
          <div className="admin-alert" role="alert">
            {getError(mutationError)}
            <button onClick={() => setError('')} aria-label="Dismiss error">
              <X size={15} />
            </button>
          </div>
        )}
        {notice && (
          <div className="admin-notice" role="status">
            {notice}
            <button onClick={() => setNotice('')} aria-label="Dismiss notice">
              <X size={15} />
            </button>
          </div>
        )}

        {isLoadingData ? (
          <div className="admin-loading">
            <div className="loading-slab" />
            <div className="loading-slab" />
            <div className="loading-slab short" />
          </div>
        ) : galleryQuery.isError || bookingQuery.isError ? (
          <div className="admin-empty">
            <CircleHelp size={24} />
            <h2>Offline or Connection Issue.</h2>
            <p>Could not load the latest data. Please check connection and retry.</p>
            <button
              className="small-pill-button"
              onClick={() => {
                void galleryQuery.refetch();
                void bookingQuery.refetch();
              }}
            >
              Retry <ArrowRight size={15} />
            </button>
          </div>
        ) : (
          <>
            {/* OVERVIEW / DASHBOARD TAB */}
            {activeTab === 'overview' && (
              <section className="admin-overview">
                <div className="welcome-strip">
                  <div>
                    <span className="section-kicker">Quick Summary</span>
                    <h2>
                      Welcome to your <em>Dashboard.</em>
                    </h2>
                    <p>Overview of your photos, bookings, and customer inquiries.</p>
                  </div>
                  <div className="welcome-mark">
                    <Aperture size={56} />
                  </div>
                </div>
                <div className="overview-metrics">
                  <article className="metric metric-coral">
                    <span>01 / Gallery</span>
                    <strong>{allGallery.length.toString().padStart(2, '0')}</strong>
                    <p>total photos ({localPhotos.length} local)</p>
                    <button onClick={() => setActiveTab('gallery')}>
                      Manage Photos <ArrowRight size={15} />
                    </button>
                  </article>
                  <article className="metric metric-teal">
                    <span>02 / Bookings</span>
                    <strong>{bookings.length.toString().padStart(2, '0')}</strong>
                    <p>total bookings received</p>
                    <button
                      onClick={() => {
                        setBookingStatusFilter('All');
                        setActiveTab('bookings');
                      }}
                    >
                      View Bookings <ArrowRight size={15} />
                    </button>
                  </article>
                  <article className="metric metric-sun">
                    <span>03 / Pending</span>
                    <strong>{pendingCount.toString().padStart(2, '0')}</strong>
                    <p>bookings awaiting reply</p>
                    <button
                      onClick={() => {
                        setBookingStatusFilter('Pending');
                        setActiveTab('bookings');
                      }}
                    >
                      Review Pending <ArrowRight size={15} />
                    </button>
                  </article>
                </div>
                <div className="overview-lower">
                  <section className="desk-card">
                    <div className="desk-card-head">
                      <div>
                        <span className="section-kicker">Recent Activity</span>
                        <h2>Recent Bookings</h2>
                      </div>
                      <button
                        className="quiet-link"
                        onClick={() => {
                          setBookingStatusFilter('All');
                          setActiveTab('bookings');
                        }}
                      >
                        All Bookings <ArrowRight size={14} />
                      </button>
                    </div>
                    {bookings.slice(0, 4).length ? (
                      bookings.slice(0, 4).map(item => (
                        <div className="recent-row" key={item.id}>
                          <div className="recent-avatar">
                            {item.name
                              .split(/\s+/)
                              .map(part => part[0])
                              .slice(0, 2)
                              .join('')
                              .toUpperCase()}
                          </div>
                          <div>
                            <b>{item.name}</b>
                            <span>
                              {item.location} · {formatDate(item.eventDate)}
                            </span>
                          </div>
                          <span className={`status-tag ${item.status.toLowerCase()}`}>{item.status}</span>
                        </div>
                      ))
                    ) : (
                      <div className="inline-empty">No bookings received yet. New inquiries will appear here.</div>
                    )}
                  </section>
                  <section className="desk-card archive-preview">
                    <div className="desk-card-head">
                      <div>
                        <span className="section-kicker">Gallery Preview</span>
                        <h2>Recent Photos</h2>
                      </div>
                      <button className="quiet-link" onClick={() => setActiveTab('gallery')}>
                        View Photos <ArrowRight size={14} />
                      </button>
                    </div>
                    {allGallery.slice(0, 3).map(item => (
                      <div className="preview-frame" key={item.id}>
                        {/\.(mp4|webm|mov)(\?.*)?$/i.test(item.mediaUrl) ? (
                          <video src={item.mediaUrl} muted playsInline preload="metadata" style={{ width: 46, height: 46, objectFit: 'cover', borderRadius: 8 }} />
                        ) : (
                          <img src={item.mediaUrl} alt={item.title} />
                        )}
                        <div>
                          <b>{item.title}</b>
                          <span>
                            {item.category}
                            {'isLocal' in item && item.isLocal && ' (Local)'}
                          </span>
                        </div>
                      </div>
                    ))}
                    {allGallery.length === 0 && (
                      <div className="inline-empty">No photos added yet. Click Add Photo to get started.</div>
                    )}
                  </section>
                </div>
              </section>
            )}

            {/* PHOTOS / GALLERY TAB */}
            {activeTab === 'gallery' && (
              <section className="admin-section">
                <div className="admin-section-heading">
                  <div>
                    <span className="section-kicker">Photo Management</span>
                    <h2>
                      All Photos <span>{allGallery.length}</span>
                    </h2>
                  </div>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <button
                      className="small-pill-button"
                      onClick={() => {
                        setEditing(null);
                        setError('');
                        setGalleryForm(galleryBlank);
                        resetLocalMediaSelection();
                        setUploadSource('local');
                        setShowPublish(true);
                      }}
                    >
                      <HardDrive size={14} /> Upload Photo / Video
                    </button>
                    <button
                      className="small-pill-button"
                      onClick={() => {
                        setEditing(null);
                        setError('');
                        setGalleryForm(galleryBlank);
                        resetLocalMediaSelection();
                        setUploadSource('url');
                        setShowPublish(true);
                      }}
                    >
                      <Plus size={15} /> Add via URL
                    </button>
                  </div>
                </div>

                {allGallery.length > 0 && (
                  <div className="admin-category-row" role="tablist" aria-label="Filter admin photos by category">
                    {(['All', ...categories] as const)
                      .filter(cat => cat === 'All' || (adminCategoryCounts.get(cat) ?? 0) > 0 || adminCategoryFilter === cat)
                      .map(cat => (
                        <button
                          key={cat}
                          type="button"
                          role="tab"
                          aria-selected={adminCategoryFilter === cat}
                          className={`admin-category-pill ${adminCategoryFilter === cat ? 'active' : ''}`}
                          onClick={() => setAdminCategoryFilter(cat)}
                        >
                          {cat} ({adminCategoryCounts.get(cat) ?? 0})
                        </button>
                      ))}
                  </div>
                )}

                {adminFilteredGallery.length ? (
                  <div className="admin-gallery-grid">
                    {adminFilteredGallery.map(item => (
                      <article className="admin-gallery-card" key={item.id}>
                        <div className="admin-card-image">
                          {isVideoMedia(item.mediaUrl) ? (
                            <video src={item.mediaUrl} muted playsInline preload="metadata" />
                          ) : (
                            <img src={item.mediaUrl} alt={item.description || item.title} loading="lazy" />
                          )}
                          <div style={{ display: 'flex', gap: '4px', position: 'absolute', bottom: '8px', left: '8px', flexWrap: 'wrap' }}>
                            <span>{item.category}</span>
                            {item.format === 'Cinema Motion Reel' && (
                              <span className="local-photo-badge">Video</span>
                            )}
                            {item.format === 'Rental Equipment' && (
                              <span className="local-photo-badge">Rental</span>
                            )}
                            {'isLocal' in item && item.isLocal && (
                              <span className="local-photo-badge">
                                <HardDrive size={9} /> Local Storage
                              </span>
                            )}
                          </div>
                        </div>
                        <div className="admin-gallery-meta">
                          <div>
                            <h3>{item.title}</h3>
                            <small>{item.format} · {item.cameraBody || 'Camera not specified'}</small>
                          </div>
                          <div className="card-actions">
                            <button aria-label={`Edit ${item.title}`} onClick={() => startEdit(item)}>
                              <Pencil size={15} />
                            </button>
                            <button aria-label={`Delete ${item.title}`} onClick={() => removeItem(item)}>
                              <Trash2 size={15} />
                            </button>
                          </div>
                        </div>
                      </article>
                    ))}
                  </div>
                ) : allGallery.length ? (
                  <div className="admin-empty">
                    <ImagePlus size={28} />
                    <h2>No photos in “{adminCategoryFilter}”.</h2>
                    <p>Upload a photo in this category or switch back to All.</p>
                    <button
                      className="small-pill-button"
                      onClick={() => {
                        setEditing(null);
                        setError('');
                        setGalleryForm({ ...galleryBlank, category: adminCategoryFilter as GalleryItemInput['category'] });
                        setUploadSource('local');
                        setShowPublish(true);
                      }}
                    >
                      Add to {adminCategoryFilter} <Plus size={15} />
                    </button>
                  </div>
                ) : (
                  <div className="admin-empty">
                    <ImagePlus size={28} />
                    <h2>No photos yet.</h2>
                    <p>Upload a photo from your device or add a direct image URL to start building your gallery.</p>
                    <button
                      className="small-pill-button"
                      onClick={() => {
                        setEditing(null);
                        setUploadSource('local');
                        setShowPublish(true);
                      }}
                    >
                      Add Your First Photo <Plus size={15} />
                    </button>
                  </div>
                )}
              </section>
            )}

            {/* BOOKINGS TAB */}
            {activeTab === 'bookings' && (
              <section className="admin-section">
                <div className="admin-section-heading">
                  <div>
                    <span className="section-kicker">Client Inquiries</span>
                    <h2>
                      All Bookings <span>{bookings.length}</span>
                    </h2>
                  </div>
                  <button
                    className="small-pill-button"
                    onClick={() => {
                      setError('');
                      setWeddingForm({
                        ...bookingBlank,
                        eventDate: new Date().toISOString().split('T')[0],
                      });
                      setShowBookingForm(true);
                    }}
                  >
                    <Plus size={15} /> Add New Booking
                  </button>
                </div>

                {bookings.length > 0 && (
                  <div className="admin-bookings-toolbar">
                    <div className="admin-category-row" style={{ marginBottom: 0 }} role="tablist" aria-label="Filter bookings by status">
                      {(['All', ...statuses] as const).map(status => (
                        <button
                          key={status}
                          type="button"
                          role="tab"
                          aria-selected={bookingStatusFilter === status}
                          className={`admin-category-pill ${bookingStatusFilter === status ? 'active' : ''}`}
                          onClick={() => setBookingStatusFilter(status)}
                        >
                          {status} ({bookingStatusCounts.get(status) ?? 0})
                        </button>
                      ))}
                    </div>
                    <input
                      type="search"
                      className="admin-booking-search"
                      value={bookingSearch}
                      onChange={event => setBookingSearch(event.target.value)}
                      placeholder="Search name, phone, service..."
                      aria-label="Search bookings"
                    />
                  </div>
                )}

                {filteredBookings.length ? (
                  <div className="booking-table-wrap">
                    <table className="booking-table">
                      <thead>
                        <tr>
                          <th>Customer Name & Contact</th>
                          <th>Event Date & Location</th>
                          <th>Service & Details</th>
                          <th>Guests</th>
                          <th>Status & Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredBookings.map(item => {
                          const hasRealEmail =
                            Boolean(item.email) &&
                            !item.email.endsWith('.local');
                          return (
                            <tr key={item.id}>
                              <td>
                                <b>{item.name}</b>
                                {hasRealEmail ? (
                                  <a href={`mailto:${item.email}`}>{item.email}</a>
                                ) : (
                                  <span style={{ display: 'block', marginTop: '4px', color: '#9ca3af', fontSize: '9px' }}>
                                    No email provided
                                  </span>
                                )}
                                <a href={`tel:${item.phone}`}>{item.phone}</a>
                              </td>
                              <td>
                                <strong>{formatDate(item.eventDate)}</strong>
                                <span>{item.location}</span>
                              </td>
                              <td>
                                <strong>{item.service}</strong>
                                {item.eventDetails && (
                                  <small style={{ display: 'block', marginTop: '4px', opacity: 0.85, maxWidth: '280px', lineHeight: 1.4 }}>
                                    {item.eventDetails}
                                  </small>
                                )}
                              </td>
                              <td>{item.guestCount}</td>
                              <td>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                  <select
                                    value={item.status}
                                    disabled={updateStatus.isPending}
                                    className={`booking-status-select status-${item.status.toLowerCase()}`}
                                    aria-label={`Status for ${item.name}`}
                                    onChange={event => changeStatus(item.id, event.target.value as WeddingBookingStatus)}
                                  >
                                    {statuses.map(status => (
                                      <option key={status}>{status}</option>
                                    ))}
                                  </select>
                                  <button
                                    type="button"
                                    aria-label={`Delete booking for ${item.name}`}
                                    disabled={deletingBookingId === item.id}
                                    onClick={() => void deleteBooking(item.id, item.name)}
                                    style={{
                                      display: 'inline-grid',
                                      placeItems: 'center',
                                      width: '32px',
                                      height: '32px',
                                      borderRadius: '8px',
                                      border: '1px solid #d5bde4',
                                      background: '#fffdf9',
                                      color: '#b91c1c',
                                      cursor: 'pointer',
                                      flexShrink: 0,
                                    }}
                                    title="Delete booking"
                                  >
                                    <Trash2 size={14} />
                                  </button>
                                </div>
                                <small>Created {formatDate(item.createdAt)}</small>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                ) : bookings.length ? (
                  <div className="admin-empty">
                    <Camera size={26} />
                    <h2>No matching bookings found.</h2>
                    <p>Try clearing the search query or switching status filter.</p>
                    <button
                      type="button"
                      className="small-pill-button"
                      onClick={() => {
                        setBookingStatusFilter('All');
                        setBookingSearch('');
                      }}
                    >
                      Show All Bookings
                    </button>
                  </div>
                ) : (
                  <div className="admin-empty">
                    <Camera size={26} />
                    <h2>No bookings yet.</h2>
                    <p>New bookings submitted through the website will appear here automatically.</p>
                  </div>
                )}
              </section>
            )}

            {/* HERO SLIDES TAB */}
            {activeTab === 'slides' && (
              <section className="admin-section">
                <div className="admin-section-heading">
                  <div>
                    <span className="section-kicker">Homepage Hero Carousel (1s Auto-Slide)</span>
                    <h2>
                      Hero Slides <span>{heroSlides.length}</span>
                    </h2>
                  </div>
                  <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                    <button className="small-pill-button" onClick={() => openSlideModal('gallery')}>
                      <ImagePlus size={14} /> Choose from Gallery
                    </button>
                    <button className="small-pill-button" onClick={() => openSlideModal('local')}>
                      <HardDrive size={14} /> Upload from Device
                    </button>
                    <button className="small-pill-button" onClick={() => openSlideModal('url')}>
                      <Plus size={15} /> Add via URL
                    </button>
                    <button
                      type="button"
                      className="logout-button"
                      style={{ padding: '9px 14px' }}
                      onClick={restoreDefaultSlides}
                    >
                      Restore Defaults
                    </button>
                  </div>
                </div>

                {heroSlides.length ? (
                  <div className="admin-gallery-grid">
                    {heroSlides.map((slide, index) => (
                      <article className="admin-gallery-card" key={slide.id}>
                        <div className="admin-card-image">
                          <img src={slide.src} alt={slide.alt} />
                          <div style={{ display: 'flex', gap: '4px', position: 'absolute', bottom: '8px', left: '8px', flexWrap: 'wrap' }}>
                            <span>Slide {String(index + 1).padStart(2, '0')}</span>
                            {!slide.isDefault && (
                              <span className="local-photo-badge">Custom</span>
                            )}
                          </div>
                        </div>
                        <div className="admin-gallery-meta">
                          <div>
                            <h3>{slide.caption}</h3>
                            <small>{slide.isDefault ? 'Default slide' : 'Added by admin'}</small>
                          </div>
                          <div className="card-actions">
                            <button aria-label={`Delete slide ${slide.caption}`} onClick={() => removeSlide(slide)}>
                              <Trash2 size={15} />
                            </button>
                          </div>
                        </div>
                      </article>
                    ))}
                  </div>
                ) : (
                  <div className="admin-empty">
                    <ImagePlus size={28} />
                    <h2>No custom slides left.</h2>
                    <p>
                      The homepage falls back to default slides while this list is empty. Choose a photo from
                      your gallery, upload a photo, or restore defaults.
                    </p>
                    <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', justifyContent: 'center' }}>
                      <button className="small-pill-button" onClick={() => openSlideModal('gallery')}>
                        Choose from Gallery <Plus size={15} />
                      </button>
                      <button
                        type="button"
                        className="logout-button"
                        style={{ padding: '9px 14px' }}
                        onClick={restoreDefaultSlides}
                      >
                        Restore Default Slides
                      </button>
                    </div>
                  </div>
                )}
              </section>
            )}
          </>
        )}
      </main>

      {/* ADD / EDIT PHOTO OR VIDEO MODAL */}
      {showPublish && (
        <div
          className="admin-modal-overlay"
          role="presentation"
          onMouseDown={event => {
            if (event.target === event.currentTarget) {
              resetLocalMediaSelection();
              setShowPublish(false);
            }
          }}
        >
          <section className="admin-modal" role="dialog" aria-modal="true" aria-labelledby="publish-heading">
            <button
              className="modal-x"
              aria-label="Close form"
              onClick={() => {
                resetLocalMediaSelection();
                setShowPublish(false);
              }}
            >
              <X size={19} />
            </button>
            <span className="section-kicker">
              {editing ? 'Edit Media' : 'Upload Photo or Video'}
            </span>
            <h2 id="publish-heading">{editing ? 'Edit Media Details' : 'Add Photo or Video'}</h2>

            {/* TAB SELECTOR: DEVICE UPLOAD VS URL */}
            <div className="upload-mode-tabs">
              <button
                type="button"
                className={`upload-mode-tab ${uploadSource === 'local' ? 'active' : ''}`}
                onClick={() => {
                  setUploadSource('local');
                  setError('');
                  resetLocalMediaSelection();
                  if (!editing) {
                    setGalleryForm(curr => ({ ...curr, mediaUrl: '' }));
                  }
                }}
              >
                <HardDrive size={14} /> Upload from Device (Photo / Video)
              </button>
              <button
                type="button"
                className={`upload-mode-tab ${uploadSource === 'url' ? 'active' : ''}`}
                onClick={() => {
                  setUploadSource('url');
                  setError('');
                  resetLocalMediaSelection();
                  if (!editing) {
                    setGalleryForm(curr => ({ ...curr, mediaUrl: '' }));
                  }
                }}
              >
                <ExternalLink size={14} /> Add from Web URL
              </button>
            </div>

            {error && <div className="form-error">{error}</div>}

            <form className="studio-form" onSubmit={publish}>
              <label>
                Photo Title
                <input
                  value={galleryForm.title}
                  onChange={event => setGalleryForm({ ...galleryForm, title: event.target.value })}
                  required
                  maxLength={120}
                  placeholder="e.g. Wedding ceremony portrait"
                />
              </label>

              <div className="studio-fields-two">
                <label>
                  Category
                  <select
                    value={galleryForm.category}
                    onChange={event => {
                      const nextCat = event.target.value as GalleryItemInput['category'];
                      const nextFormat: GalleryItemInput['format'] =
                        !editing && nextCat === 'Pre-Wedding Cinematic Video'
                          ? 'Cinema Motion Reel'
                          : !editing && (nextCat === 'LED Wall on Rent' || nextCat === 'Drone on Rent')
                          ? 'Rental Equipment'
                          : !editing
                          ? 'Still Photograph'
                          : galleryForm.format;
                      setGalleryForm({
                        ...galleryForm,
                        category: nextCat,
                        format: nextFormat,
                      });
                    }}
                  >
                    {categories.map(option => (
                      <option key={option} value={option}>{option}</option>
                    ))}
                    {!categories.includes(galleryForm.category as (typeof categories)[number]) && (
                      <option value={galleryForm.category}>{galleryForm.category}</option>
                    )}
                  </select>
                </label>
                <label>
                  Format
                  <select
                    value={galleryForm.format}
                    onChange={event =>
                      setGalleryForm({
                        ...galleryForm,
                        format: event.target.value as GalleryItemInput['format'],
                      })
                    }
                  >
                    {formats.map(option => (
                      <option key={option}>{option}</option>
                    ))}
                  </select>
                </label>
              </div>

              {/* DEVICE UPLOAD COMPONENT (PHOTOS & VIDEOS) */}
              {uploadSource === 'local' ? (
                <div>
                  <label style={{ marginBottom: '6px', display: 'block' }}>
                    Select Photo or Video from Computer / Phone
                  </label>
                  <input
                    type="file"
                    ref={fileInputRef}
                    accept="image/*,video/*,.mp4,.webm,.mov,.m4v,.ogv,.ogg"
                    style={{ display: 'none' }}
                    onChange={handleFileChange}
                  />

                  {localImagePreview ? (
                    <div className="dropzone-preview">
                      {localMediaKind === 'video' || isVideoMedia(localImagePreview) ? (
                        <video src={localImagePreview} controls muted playsInline />
                      ) : (
                        <img src={localImagePreview} alt="Selected preview" />
                      )}
                      <button
                        type="button"
                        className="dropzone-remove"
                        onClick={() => {
                          resetLocalMediaSelection();
                          setGalleryForm(curr => ({ ...curr, mediaUrl: '' }));
                        }}
                        title="Remove media"
                      >
                        <X size={16} />
                      </button>
                    </div>
                  ) : (
                    <div
                      className="dropzone-box"
                      onClick={() => fileInputRef.current?.click()}
                    >
                      <UploadCloud size={32} style={{ color: '#9333ea', margin: '0 auto 8px' }} />
                      <div style={{ fontWeight: 700, fontSize: '14px', color: '#581c87' }}>
                        {isCompressing ? 'Preparing media…' : 'Click or tap here to choose photo or video'}
                      </div>
                      <div style={{ fontSize: '11px', color: '#7e22ce', marginTop: '4px' }}>
                        Supported formats: JPG, PNG, WebP, MP4, WebM, MOV (videos up to 150 MB).
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <label>
                  Image or Video URL (Direct link)
                  <input
                    type="url"
                    value={galleryForm.mediaUrl}
                    onChange={event => setGalleryForm({ ...galleryForm, mediaUrl: event.target.value })}
                    required
                    maxLength={2048}
                    placeholder="https://... (.jpg, .png, .mp4, .webm, .mov)"
                  />
                </label>
              )}

              <label>
                Camera / Gear <span className="optional">OPTIONAL</span>
                <input
                  value={galleryForm.cameraBody ?? ''}
                  onChange={event => setGalleryForm({ ...galleryForm, cameraBody: event.target.value })}
                  maxLength={120}
                  placeholder="e.g. Sony FX3 / Canon R5"
                />
              </label>

              <label>
                Description <span className="optional">OPTIONAL</span>
                <textarea
                  value={galleryForm.description}
                  onChange={event => setGalleryForm({ ...galleryForm, description: event.target.value })}
                  maxLength={1200}
                  placeholder="Add a short note about this photo or video."
                />
              </label>

              <button
                className="pill-button purple-button"
                disabled={createGallery.isPending || updateGallery.isPending || isCompressing || isUploadingMedia}
              >
                {isUploadingMedia
                  ? 'Uploading media…'
                  : isCompressing
                  ? 'Preparing media…'
                  : createGallery.isPending || updateGallery.isPending
                  ? 'Saving media…'
                  : editing
                  ? 'Save Changes'
                  : 'Save & Publish to Gallery'}{' '}
                <Save size={16} />
              </button>
            </form>
          </section>
        </div>
      )}

      {/* ADD HERO SLIDE MODAL */}
      {showSlideModal && (
        <div
          className="admin-modal-overlay"
          role="presentation"
          onMouseDown={event => {
            if (event.target === event.currentTarget) setShowSlideModal(false);
          }}
        >
          <section className="admin-modal" role="dialog" aria-modal="true" aria-labelledby="slide-modal-heading">
            <button className="modal-x" aria-label="Close form" onClick={() => setShowSlideModal(false)}>
              <X size={19} />
            </button>
            <span className="section-kicker">Homepage Hero Slider</span>
            <h2 id="slide-modal-heading">Add Slide Photo</h2>

            <div className="upload-mode-tabs">
              <button
                type="button"
                className={`upload-mode-tab ${slideSource === 'gallery' ? 'active' : ''}`}
                onClick={() => {
                  setSlideSource('gallery');
                  setSlideSrc('');
                  setError('');
                }}
              >
                <ImagePlus size={14} /> Choose from Gallery
              </button>
              <button
                type="button"
                className={`upload-mode-tab ${slideSource === 'local' ? 'active' : ''}`}
                onClick={() => {
                  setSlideSource('local');
                  setSlideSrc('');
                  setError('');
                }}
              >
                <HardDrive size={14} /> Upload from Device
              </button>
              <button
                type="button"
                className={`upload-mode-tab ${slideSource === 'url' ? 'active' : ''}`}
                onClick={() => {
                  setSlideSource('url');
                  setSlideSrc('');
                  setError('');
                }}
              >
                <ExternalLink size={14} /> Image URL
              </button>
            </div>

            {error && <div className="form-error">{error}</div>}

            <form className="studio-form" onSubmit={submitHeroSlide}>
              {slideSource === 'gallery' && (
                <div>
                  <label style={{ marginBottom: '6px', display: 'block' }}>
                    Select an uploaded photo from Gallery ({allGallery.filter(g => !/\.(mp4|webm|mov)(\?.*)?$/i.test(g.mediaUrl)).length})
                  </label>
                  {allGallery.filter(g => !/\.(mp4|webm|mov)(\?.*)?$/i.test(g.mediaUrl)).length > 0 ? (
                    <div className="gallery-picker-grid">
                      {allGallery
                        .filter(g => !/\.(mp4|webm|mov)(\?.*)?$/i.test(g.mediaUrl))
                        .map(photo => {
                          const isSelected = slideSrc === photo.mediaUrl;
                          return (
                            <button
                              type="button"
                              key={photo.id}
                              className={`gallery-picker-item ${isSelected ? 'selected' : ''}`}
                              onClick={() => {
                                setSlideSrc(photo.mediaUrl);
                                setSlideCaption(photo.title);
                              }}
                            >
                              <img src={photo.mediaUrl} alt={photo.title} loading="lazy" />
                              <span>{photo.title}</span>
                              {isSelected && (
                                <i className="gallery-picker-check" aria-hidden="true">
                                  ✓
                                </i>
                              )}
                            </button>
                          );
                        })}
                    </div>
                  ) : (
                    <div className="inline-empty">
                      No photos in your gallery yet. Upload a photo first or switch to Upload from Device.
                    </div>
                  )}
                </div>
              )}

              {slideSource === 'local' && (
                <div>
                  <label style={{ marginBottom: '6px', display: 'block' }}>
                    Select Slide Photo from Device
                  </label>
                  <input
                    type="file"
                    ref={slideFileInputRef}
                    accept="image/*"
                    style={{ display: 'none' }}
                    onChange={handleSlideFileChange}
                  />
                  {slideSrc ? (
                    <div className="dropzone-preview">
                      <img src={slideSrc} alt="Selected slide preview" />
                      <button
                        type="button"
                        className="dropzone-remove"
                        onClick={() => {
                          setSlideSrc('');
                          if (slideFileInputRef.current) slideFileInputRef.current.value = '';
                        }}
                        title="Remove photo"
                      >
                        <X size={16} />
                      </button>
                    </div>
                  ) : (
                    <div className="dropzone-box" onClick={() => slideFileInputRef.current?.click()}>
                      <UploadCloud size={32} style={{ color: '#9333ea', margin: '0 auto 8px' }} />
                      <div style={{ fontWeight: 700, fontSize: '14px', color: '#581c87' }}>
                        {isSlideCompressing ? 'Optimizing photo…' : 'Click to choose slide photo from device'}
                      </div>
                      <div style={{ fontSize: '11px', color: '#7e22ce', marginTop: '4px' }}>
                        Supported: JPG, PNG, WebP. Syncs automatically with homepage.
                      </div>
                    </div>
                  )}
                </div>
              )}

              {slideSource === 'url' && (
                <label>
                  Image URL (Direct link)
                  <input
                    type="url"
                    value={slideSrc}
                    onChange={event => setSlideSrc(event.target.value)}
                    required
                    maxLength={2048}
                    placeholder="https://images.pexels.com/..."
                  />
                </label>
              )}

              <label>
                Slide Caption <span className="optional">OPTIONAL</span>
                <input
                  value={slideCaption}
                  onChange={event => setSlideCaption(event.target.value)}
                  maxLength={120}
                  placeholder="e.g. Golden hour portraits"
                />
              </label>

              <button className="pill-button purple-button" disabled={isSlideCompressing}>
                {isSlideCompressing ? 'Optimizing photo…' : 'Add to Hero Slides'} <Save size={16} />
              </button>
            </form>
          </section>
        </div>
      )}

      {/* CREATE BOOKING MODAL */}
      {showBookingForm && (
        <div
          className="admin-modal-overlay"
          role="presentation"
          onMouseDown={event => {
            if (event.target === event.currentTarget) setShowBookingForm(false);
          }}
        >
          <section className="admin-modal booking-modal" role="dialog" aria-modal="true">
            <button className="modal-x" aria-label="Close form" onClick={() => setShowBookingForm(false)}>
              <X size={19} />
            </button>
            <span className="section-kicker">New Entry</span>
            <h2>Create New Booking</h2>
            {error && <div className="form-error">{error}</div>}
            <form className="studio-form" onSubmit={submitAdminBooking}>
              <div className="studio-fields-two">
                <label>
                  Customer Name
                  <input
                    value={weddingForm.name}
                    onChange={event => setWeddingForm({ ...weddingForm, name: event.target.value })}
                    required
                    minLength={2}
                    placeholder="Full Name"
                  />
                </label>
                <label>
                  Email Address
                  <input
                    type="email"
                    value={weddingForm.email}
                    onChange={event => setWeddingForm({ ...weddingForm, email: event.target.value })}
                    required
                    placeholder="email@example.com"
                  />
                </label>
                <label>
                  Mobile Number
                  <input
                    value={weddingForm.phone}
                    onChange={event => setWeddingForm({ ...weddingForm, phone: event.target.value })}
                    required
                    minLength={6}
                    placeholder="9301455577"
                  />
                </label>
                <label>
                  Event Date
                  <input
                    type="date"
                    value={weddingForm.eventDate}
                    onChange={event => setWeddingForm({ ...weddingForm, eventDate: event.target.value })}
                    required
                  />
                </label>
                <label>
                  Location / Venue
                  <input
                    value={weddingForm.location}
                    onChange={event => setWeddingForm({ ...weddingForm, location: event.target.value })}
                    required
                    minLength={2}
                    placeholder="City or venue name"
                  />
                </label>
                <label>
                  Number of Guests
                  <input
                    type="number"
                    min="1"
                    value={weddingForm.guestCount}
                    onChange={event =>
                      setWeddingForm({ ...weddingForm, guestCount: Number(event.target.value) })
                    }
                    required
                  />
                </label>
                <label className="span-two">
                  Selected Service
                  <select
                    value={weddingForm.service}
                    onChange={event =>
                      setWeddingForm({
                        ...weddingForm,
                        service: event.target.value as WeddingBookingInput['service'],
                      })
                    }
                  >
                    <option>Photography</option>
                    <option>Films</option>
                    <option>Both Photography and Films</option>
                  </select>
                </label>
                <label className="span-two">
                  Event Details & Notes
                  <textarea
                    value={weddingForm.eventDetails}
                    onChange={event => setWeddingForm({ ...weddingForm, eventDetails: event.target.value })}
                    required
                    minLength={15}
                    placeholder="Event schedule, venue details, or special requests..."
                  />
                </label>
              </div>
              <button className="pill-button purple-button" disabled={createBooking.isPending}>
                {createBooking.isPending ? 'Saving…' : 'Save Booking'} <Plus size={16} />
              </button>
            </form>
          </section>
        </div>
      )}
    </div>
  );
}

import JournalIndex from './pages/JournalIndex';
import JournalArticle from './pages/JournalArticle';

function App() {
  return (
    <Switch>
      <Route path="/admin">{() => <AdminPage />}</Route>
      <Route path="/admin/:rest*">{() => <AdminPage />}</Route>
      <Route path="/blog">{() => <JournalIndex />}</Route>
      <Route path="/blog/category/:category">
        {(params) => <JournalIndex initialCategorySlug={params.category} />}
      </Route>
      <Route path="/blog/:slug">{(params) => <JournalArticle slug={params.slug} />}</Route>
      <Route>{() => <Home />}</Route>
    </Switch>
  );
}

export default App;
