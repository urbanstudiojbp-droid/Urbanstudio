import { ArrowUpRight } from "lucide-react";
import "./_group.css";
import "./ColorPop.css";

const heroPhoto =
  "https://images.pexels.com/photos/1858175/pexels-photo-1858175.jpeg?auto=compress&cs=tinysrgb&w=1300";

const studioStats = [
  ["12+", "Years of studio craft"],
  ["450+", "Editorial sessions"],
  ["98.4%", "Patron delight"],
  ["14", "Global photography awards"],
];

export function ColorPop() {
  return (
    <main className="wargo-hero-preview color-pop">
      <section className="hero page-shell">
        <div>
          <div className="eyebrow">New York &amp; Paris · Worldwide dispatch</div>
          <h1>
            <span>LIGHT.</span>
            <span>SHADOW.</span>
            <span className="serif-italic">Humanity.</span>
          </h1>
          <p className="hero-copy">
            We don’t capture poses.
            <br />
            We make room for presence.
          </p>
          <div className="hero-ctas">
            <a className="button-dark" href="#gallery">
              Explore the work <ArrowUpRight size={13} style={{ marginLeft: 10 }} />
            </a>
            <a className="text-link" href="#booking">
              Book a consultation
            </a>
          </div>
        </div>

        <div className="hero-visual">
          <img
            className="hero-photo"
            src={heroPhoto}
            alt="A joyful studio portrait in a monochrome treatment"
          />
          <div className="viewfinder" aria-hidden="true">
            <span className="finder-corner a" />
            <span className="finder-corner b" />
            <span className="finder-corner c" />
            <span className="finder-corner d" />
            <span className="live-tag">LIVE 5600K</span>
            <span className="exif-tag">f/1.4 · 1/500s · ISO 100 · 50mm</span>
          </div>
          <div className="hero-caption">
            <span>Fig. 01 — Presence, unposed</span>
            <span>Studio / 2024</span>
          </div>
        </div>
      </section>

      <div className="page-shell">
        <div className="stats-band">
          {studioStats.map(([value, label]) => (
            <div className="stat" key={label}>
              <strong>{value}</strong>
              <span>{label}</span>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
