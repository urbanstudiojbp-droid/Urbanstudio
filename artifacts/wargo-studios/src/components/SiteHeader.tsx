import { useEffect, useState } from 'react';
import { Link, useLocation } from 'wouter';
import { Aperture, ArrowRight, Menu, X } from 'lucide-react';

interface SiteHeaderProps {
  activePath?: string;
}

export function SiteHeader({ activePath }: SiteHeaderProps) {
  const [location] = useLocation();
  const currentPath = activePath ?? location;
  const [menuOpen, setMenuOpen] = useState(false);
  const [overDark, setOverDark] = useState(false);

  const isBlog = currentPath.startsWith('/blog');
  const isHome = !isBlog && !currentPath.startsWith('/admin');

  useEffect(() => {
    setMenuOpen(false);
  }, [currentPath]);

  useEffect(() => {
    if (typeof window === 'undefined' || !('IntersectionObserver' in window)) return;
    const darkSections = Array.from(
      document.querySelectorAll('.services-section, .contact-section, .site-footer'),
    );
    if (darkSections.length === 0) {
      setOverDark(false);
      return;
    }

    const visibleDark = new Set<Element>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            visibleDark.add(entry.target);
          } else {
            visibleDark.delete(entry.target);
          }
        }
        setOverDark(visibleDark.size > 0);
      },
      {
        rootMargin: '-1px 0px -92% 0px',
        threshold: 0,
      },
    );

    for (const el of darkSections) observer.observe(el);
    return () => observer.disconnect();
  }, [currentPath]);

  return (
    <header className={`site-header${overDark ? ' header-over-dark' : ''}`}>
      <div className="studio-shell header-inner">
        <Link className="brand-lockup" href="/" aria-label="Urban Studio home" data-testid="link-home">
          <span className="brand-mark">
            <Aperture size={22} strokeWidth={2.4} />
          </span>
          <span>
            urban<span className="brand-lens">studio</span>
            <small>JABALPUR</small>
          </span>
        </Link>
        <button
          className="mobile-menu-toggle"
          type="button"
          aria-label={menuOpen ? 'Close navigation' : 'Open navigation'}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((prev) => !prev)}
          data-testid="button-mobile-menu"
        >
          {menuOpen ? <X size={21} /> : <Menu size={21} />}
        </button>
        <nav className={`main-nav ${menuOpen ? 'nav-open' : ''}`} aria-label="Main navigation">
          <a
            className={`studio-link${isHome ? ' active-link' : ''}`}
            href={isHome ? '#top' : '/'}
            onClick={() => setMenuOpen(false)}
          >
            Home
          </a>
          <a className="studio-link" href="/#about" onClick={() => setMenuOpen(false)}>
            About Us
          </a>
          <a className="studio-link" href="/#experience" onClick={() => setMenuOpen(false)}>
            Services
          </a>
          <a className="studio-link" href="/#work" onClick={() => setMenuOpen(false)}>
            Gallery
          </a>
          <Link
            className={`studio-link${isBlog ? ' active-link' : ''}`}
            href="/blog"
            onClick={() => setMenuOpen(false)}
          >
            Journal
          </Link>
          <a className="studio-link" href="/#contact" onClick={() => setMenuOpen(false)}>
            Contact Us
          </a>
          <a className="nav-cta" href="/#contact" onClick={() => setMenuOpen(false)}>
            Book Your Photoshoot <ArrowRight size={15} />
          </a>
        </nav>
      </div>
    </header>
  );
}
