import { Link } from 'wouter';
import { Aperture, ArrowRight, ArrowUpRight, Mail, MapPin, Phone } from 'lucide-react';
import { FaFacebookF, FaInstagram, FaWhatsapp, FaYoutube } from 'react-icons/fa';
import { getLatestJournalPosts } from '../data/journalPosts';
import { BlogCard } from './BlogCard';

const OFFICIAL_SERVICES = [
  'Wedding Photography',
  'Pre-Wedding Cinematic Video',
  'Candid Photography & Video',
  'Traditional Photography & Video',
  'Maternity Photography',
  'Baby Photoshoot',
  'Fashion Photography',
  'Product Photography',
  'LED Wall on Rent',
  'Drone on Rent',
] as const;

export function SiteFooter() {
  const latestPosts = getLatestJournalPosts(3);
  const currentYear = new Date().getFullYear();

  return (
    <footer className="site-footer journal-footer">
      <div className="studio-shell">
        {/* From the Journal strip */}
        <section className="footer-journal-strip" aria-labelledby="footer-journal-heading">
          <div className="footer-journal-head">
            <div>
              <span className="footer-journal-eyebrow">READ OUR LATEST</span>
              <h2 id="footer-journal-heading">From the Journal</h2>
            </div>
            <Link href="/blog" className="footer-journal-all">
              View all posts <ArrowRight size={15} />
            </Link>
          </div>
          <div className="footer-journal-grid">
            {latestPosts.map((post) => (
              <BlogCard key={post.id} post={post} variant="compact" />
            ))}
          </div>
        </section>

        <div className="footer-gold-divider" aria-hidden="true" />

        {/* 4 Main Footer Columns */}
        <div className="footer-columns">
          <div className="footer-col footer-col-brand">
            <Link className="brand-lockup footer-brand" href="/">
              <span className="brand-mark">
                <Aperture size={20} />
              </span>
              <span>
                urban<span className="brand-lens">studio</span>
                <small>JABALPUR</small>
              </span>
            </Link>
            <p className="footer-tagline">Capturing emotions. Creating memories.</p>
            <p className="footer-subcopy">
              25+ years of Urban Studio legacy in Jabalpur, led by Sunil Gupta (30 years of photography
              experience).
            </p>
            <div className="footer-social-row" aria-label="Urban Studio social media links">
              <a
                href="https://www.instagram.com/the_bridestudio/"
                target="_blank"
                rel="noreferrer"
                aria-label="Follow Urban Studio on Instagram"
                className="footer-social-icon"
              >
                <FaInstagram size={15} />
              </a>
              <a
                href="https://www.facebook.com/share/1NQzGh53b8/"
                target="_blank"
                rel="noreferrer"
                aria-label="Follow Urban Studio on Facebook"
                className="footer-social-icon"
              >
                <FaFacebookF size={14} />
              </a>
              <a
                href="https://youtube.com/@guptastudio."
                target="_blank"
                rel="noreferrer"
                aria-label="Subscribe to Urban Studio on YouTube"
                className="footer-social-icon"
              >
                <FaYoutube size={15} />
              </a>
              <a
                href="https://wa.me/919301455577"
                target="_blank"
                rel="noreferrer"
                aria-label="Enquire with Urban Studio on WhatsApp"
                className="footer-social-icon footer-social-whatsapp"
              >
                <FaWhatsapp size={15} />
              </a>
            </div>
          </div>

          <div className="footer-col">
            <h3>Services</h3>
            <ul className="footer-link-list footer-services-cols">
              {OFFICIAL_SERVICES.map((service) => (
                <li key={service}>
                  <a href="/#experience">{service}</a>
                </li>
              ))}
            </ul>
          </div>

          <div className="footer-col">
            <h3>Explore</h3>
            <ul className="footer-link-list">
              <li>
                <a href="/#about">About</a>
              </li>
              <li>
                <a href="/#work">Gallery</a>
              </li>
              <li>
                <Link href="/blog">Journal</Link>
              </li>
              <li>
                <a href="/#contact">Contact</a>
              </li>
              <li>
                <Link href="/admin" data-testid="link-admin">
                  Studio Admin
                </Link>
              </li>
            </ul>
          </div>

          <div className="footer-col">
            <h3>Contact &amp; Locations</h3>
            <ul className="footer-contact-list">
              <li>
                <Phone size={14} aria-hidden="true" />
                <a href="tel:+919301455577">+91 93014 55577</a>
              </li>
              <li>
                <Mail size={14} aria-hidden="true" />
                <a href="mailto:urbanstudiojbp@gmail.com">urbanstudiojbp@gmail.com</a>
              </li>
              <li>
                <FaWhatsapp size={14} aria-hidden="true" />
                <a href="https://wa.me/919301455577" target="_blank" rel="noreferrer">
                  WhatsApp Enquiry <ArrowUpRight size={12} />
                </a>
              </li>
              <li className="footer-location-item">
                <MapPin size={14} aria-hidden="true" />
                <div>
                  <strong>1. Urban Studio</strong>
                  <span>Samdareey Mall, Civic Centre, Jabalpur, Madhya Pradesh, India</span>
                  <a
                    href="https://maps.app.goo.gl/fua9hFn5q67YVhLi8"
                    target="_blank"
                    rel="noreferrer"
                  >
                    Open in Google Maps <ArrowUpRight size={12} />
                  </a>
                </div>
              </li>
              <li className="footer-location-item">
                <MapPin size={14} aria-hidden="true" />
                <div>
                  <strong>2. Gupta Studio</strong>
                  <span>Ranjhi, Jabalpur, Madhya Pradesh, India</span>
                  <a
                    href="https://maps.app.goo.gl/FMnA2xDqLbD4DD6e9"
                    target="_blank"
                    rel="noreferrer"
                  >
                    Open in Google Maps <ArrowUpRight size={12} />
                  </a>
                </div>
              </li>
            </ul>
          </div>
        </div>

        {/* Footer Bottom Bar */}
        <div className="footer-bottom-bar">
          <span>© {currentYear} Urban Studio. All rights reserved.</span>
          <Link href="/blog" className="footer-bottom-journal-link">
            Stories &amp; Planning Guides <ArrowRight size={13} />
          </Link>
        </div>
      </div>
    </footer>
  );
}
