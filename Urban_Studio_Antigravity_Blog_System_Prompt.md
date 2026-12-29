# URBAN STUDIO — COMPLETE WEBSITE JOURNAL / BLOG SYSTEM IMPLEMENTATION BRIEF

**Purpose:** Implement a complete, production-ready Journal (blog) system for the existing Urban Studio website, including seven full SEO-focused articles, responsive blog pages, and a latest-posts section in the footer.

**Primary instruction:** Work inside the existing website project. First inspect its framework, routing, components, assets, typography, design tokens, and current navigation/footer. Then implement the requirements below using the project's existing conventions. Do not replace the website, rebuild unrelated pages, or change the current visual identity outside the Journal/blog components unless absolutely required for integration.

---

# 1. BUSINESS IDENTITY — USE THESE DETAILS AS THE SOURCE OF TRUTH

## 1.1 Main brand

- **Public-facing brand and website wordmark:** Urban Studio
- **Primary location:** Urban Studio, Samdareey Mall, Civic Centre, Jabalpur, Madhya Pradesh, India
- **Primary Google Maps link:** https://maps.app.goo.gl/fua9hFn5q67YVhLi8
- **Secondary studio/location:** Gupta Studio, Ranjhi, Jabalpur, Madhya Pradesh, India
- **Secondary Google Maps link:** https://maps.app.goo.gl/FMnA2xDqLbD4DD6e9
- **Studio legacy:** Established for approximately 25 years (use “25+ years” or “over 25 years”; do not invent an establishment year).
- **Owner and photographer:** Sunil Gupta
- **Photographer's experience:** 30 years (use “30 years of photography experience” or “30+ years of experience” where appropriate).
- **Email:** urbanstudiojbp@gmail.com
- **Phone:** +91 93014 55577
- **WhatsApp enquiry link:** https://wa.me/919301455577

## 1.2 Brand and location rules

1. Urban Studio is always the main brand. The logo, website title, header wordmark, metadata brand name, footer wordmark, and primary calls to action must say **Urban Studio**.
2. Mention **Gupta Studio** in the homepage introduction as the studio's second location, and list its details as the second location wherever locations are shown. Do not make Gupta Studio the main website brand.
3. Show the Urban Studio address first and Gupta Studio second.
4. Do not merge the two Google Maps links or attach the wrong map link to a location.
5. Use Jabalpur, Madhya Pradesh, India as the local SEO location. Never leave `[CITY]`, `[STATE]`, or `[City]` in visible website content.
6. Do not invent a street number, floor, shop number, pin code, opening hours, or more precise address than has been supplied. Use the supplied map links for directions.
7. Do not state that Sunil Gupta is the founder unless that is separately confirmed. Use **Owner & Photographer**.
8. Do not invent awards, certifications, client names, testimonials, number of weddings, equipment specifications, or guarantees.
9. The studio's 25+ year legacy and Sunil Gupta's 30 years of experience are separate facts. Do not conflate them or claim that the studio itself has 30 years of history.

## 1.3 Official services

Use these service names consistently across navigation, service links, blog references, and footer:

1. Wedding Photography
2. Pre-Wedding Cinematic Video
3. Candid Photography & Video
4. Traditional Photography & Video
5. Maternity Photography
6. Baby Photoshoot
7. Fashion Photography
8. Product Photography
9. LED Wall on Rent
10. Drone on Rent

Do not add services that have not been supplied.

## 1.4 Gallery categories

Use these exact gallery filters, in this order:

1. All
2. Wedding Photography
3. Pre-Wedding Cinematic Video
4. Candid (Photo & Video)
5. Traditional (Photo & Video)
6. Maternity Photography
7. Baby Photoshoot
8. Fashion Photography
9. Product Photography
10. LED Wall on Rent
11. Drone on Rent

## 1.5 Official social links

- **Instagram:** https://www.instagram.com/the_bridestudio/
- **Facebook:** https://www.facebook.com/share/1NQzGh53b8/
- **YouTube:** https://youtube.com/@guptastudio.

Only show social platforms for which a link has been supplied. Do not add Pinterest or any other unprovided social account. Use accessible icon links with descriptive accessible labels and open external links safely.

## 1.6 Supplied photographer portrait

A photographer portrait has been supplied in the conversation. Check whether that image is available in the project assets. If it is, use it for the About section only if it is a good fit for the existing layout. Preserve Sunil Gupta's real appearance; do not generate a replacement face, alter identity, or use AI-generated people as if they were the real photographer. Use an optimized responsive version with meaningful alt text. If the supplied portrait is not in the project, do not invent or substitute a different person; leave the current About image in place and report that the portrait asset needs to be added.

---

# 2. IMPLEMENTATION APPROACH AND DESIGN SYSTEM

## 2.1 Inspect before editing

- Identify the existing framework (React, Next.js, Vite, plain HTML, or other), router, CSS strategy, component structure, package manager, and build scripts.
- Inspect the current Home, About, Gallery, Services, Contact, header, and footer components before making changes.
- Reuse the existing design language, button styles, spacing, typography, navigation, and responsive breakpoints wherever possible.
- Do not replace existing content or functionality unrelated to the requested Journal/blog work.
- Do not add a new UI framework or heavy dependencies when the current stack can support the feature.
- Do not add a CMS or paid service unless the project already uses one. Keep the blog data in a maintainable local JSON/MDX/TS data source.

## 2.2 Journal visual tokens

The attached blog brief specifies the following editorial palette. Use these exact values for the Journal/blog components **where they fit the existing Urban Studio website design**. Do not force a site-wide redesign or change unrelated existing pages to these colours.

- Warm Ivory: `#F6F1E7` — Journal page backgrounds and light surfaces.
- Obsidian: `#0B0B0C` — footer and selected dark editorial bands.
- Champagne Gold: `#C6A664` — accents, CTAs, icons, and subtle dividers.
- Coral/Pink: `#E8566E` — may accent the word “Work” in “Explore Our Work” only if that heading already exists and the accent suits the current design.
- Purple: `#6B2D9E` — optional outlined category/filter accents only if consistent with existing website styling.
- Typography: serif display headings, readable sans-serif body copy, and mono labels/eyebrows. Prefer fonts already loaded by the site; do not download or add unnecessary font files.

Motion should be restrained and accessible:
- Editorial fades around 500–700ms where useful.
- Image hover zoom around 1.03–1.05.
- Hover lift around 2–4px.
- Light hero parallax around 10–20px only if already supported and it does not affect performance.
- No 3D tilt, heavy glow, flashy animations, or scroll-jacking.
- Respect `prefers-reduced-motion`.

Keep Journal/blog pages light and readable. Do not place the portfolio/gallery itself inside a dark band. A dark footer is acceptable. Preserve the rhythm of the existing website rather than imposing a new section structure across the whole site.

---

# 3. BLOG SYSTEM ARCHITECTURE

## 3.1 Routes

Implement routes using the project's existing router. Target route structure:

- `/blog` — Journal index with search and category filters.
- `/blog/:slug` — individual article.
- `/blog/category/:category` — category listing (optional if the index filter already provides a strong accessible equivalent).
- `/blog/tag/:tag` — optional tag listing.

Use clean, canonical, lowercase, hyphenated slugs. Ensure direct navigation and refresh work on nested routes in the deployed environment.

## 3.2 Blog index page

- Editorial hero on a light background.
- H1: **Journal** or **Stories & Guides**.
- Intro copy that presents Urban Studio as a Jabalpur photography and cinematography studio sharing practical planning advice and visual storytelling guidance.
- Search input with a proper label; search title, excerpt, categories, and tags.
- Category filter pills with result counts:
  - All
  - Weddings
  - Pre-Wedding
  - Candid & Traditional
  - Maternity & Baby
  - Fashion
  - Product
  - Rentals
- Counts must be calculated from the actual blog data, not hard-coded.
- Card grid: 3 columns on desktop, 2 on tablet, 1 on mobile.
- Each card includes a 16:10 cover image, category chip, title, two-line excerpt, read time, and publication date.
- Subtle grayscale-to-colour image hover only if it matches the site's existing gallery treatment; keep the image accessible and readable.
- Add pagination or a “Load more” button if needed. For only seven articles, do not add unnecessary pagination; show all seven if the design allows.
- Provide a clear empty state when no articles match the search/filter.
- Use semantic headings, keyboard-accessible controls, visible focus states, and useful alt text.

## 3.3 Blog card component

Create a reusable card component that accepts a blog post object. The whole card may be a link, but do not nest buttons/links inside an anchor. Include:

- Cover image with intrinsic dimensions or aspect ratio to reduce layout shift.
- Category label.
- Article title.
- Short excerpt.
- Read time and publish date.
- Hover and focus treatments consistent with the rest of the website.
- Descriptive image alt text; do not use keyword-stuffed alt text.

## 3.4 Individual article page

Each post page must include:

- Breadcrumbs: Home → Journal → Category → Article title.
- One H1 only.
- Meta strip: category, publish date, read time, author **Urban Studio**.
- Cover image with descriptive alt text and responsive sizing; maximum content width approximately 1200px.
- Article body with a comfortable reading width (approximately 720px), good line height (around 1.7–1.8), and a clear heading hierarchy.
- Sticky table of contents on wider screens only when it does not obstruct content; provide a non-sticky/mobile version.
- Lazy-loaded in-body images. Prefer WebP/AVIF generated by the project's existing image pipeline. Use descriptive, lowercase filenames where assets are being added.
- “Pro Tip” callout with a champagne-gold accent and high text contrast.
- Comparison tables with a dark header row and light body, horizontally scrollable on small screens.
- FAQ section at the end. Use a native accessible disclosure/accordion pattern.
- Author/CTA panel: **Planning a shoot in Jabalpur? Talk to Urban Studio.** Link to the relevant existing service/contact page and include a WhatsApp enquiry link where appropriate.
- Three related-post cards selected from valid article slugs, not random or broken links.
- Share actions: WhatsApp share, copy article link, and Instagram profile link. Do not promise a direct Instagram share-sheet action if the browser/platform does not support it; Instagram may simply link to the studio profile.
- Previous/Next article navigation based on the defined post order.
- Unique page title, meta description, canonical URL, Open Graph and Twitter card metadata.
- Article JSON-LD and FAQPage JSON-LD generated from the same article data used to render the page. Ensure valid JSON serialization and escape script-sensitive content safely.

Do not claim that adding FAQ schema guarantees a Google FAQ rich result. Follow the current Google Search structured-data documentation and use schema only when the visible page content genuinely supports it.

## 3.5 Data model and content storage

Store posts in local JSON, TypeScript data, or MDX files using a maintainable structure. Adding a new post should not require modifying the layout components.

Suggested schema:

```ts
{
  id: string,
  slug: string,
  title: string,
  metaTitle: string,
  metaDescription: string,
  primaryKeyword: string,
  secondaryKeywords: string[],
  category: string,
  tags: string[],
  coverImage: string,
  coverAlt: string,
  excerpt: string,
  readTime: string,
  publishDate: string,
  updatedDate: string,
  author: "Urban Studio",
  body: string,
  faq: [{ question: string, answer: string }],
  internalLinks: [{ label: string, href: string }],
  relatedPosts: string[],
  featured: boolean,
  order: number
}
```

Use real dates when publishing. Do not invent a historical publish date. If the site has no CMS, create a single well-organized data directory and document how to add a post.

---

# 4. FOOTER — JOURNAL STRIP AND BUSINESS DETAILS

The footer must retain its current overall structure and become consistent with the Urban Studio identity. If the existing footer is different, extend it rather than replacing unrelated features.

## 4.1 “From the Journal” strip

Add a dedicated section above the main footer columns:

- Small eyebrow: **READ OUR LATEST**.
- Heading: **From the Journal**.
- Right-side link: **View all posts →** linking to `/blog`.
- Display the three latest posts dynamically, sorted by publish date (or by the defined order when dates are intentionally equal/empty during development).
- Desktop: 3 compact cards in one row. Mobile: cards stacked or in a clean horizontal scroll with keyboard support.
- Each card includes a small cover image, gold-outline category chip, one-line title, read time, and date.
- Make each card keyboard accessible and clickable.
- Subtle hover lift only; no glow.
- Add a thin champagne-gold divider below the strip.

## 4.2 Main footer columns

Use the existing footer column structure where available. Suggested content:

**Column 1 — Brand**
- Urban Studio wordmark.
- Tagline: **Capturing emotions. Creating memories.**
- Instagram, Facebook, YouTube, and WhatsApp links only.

**Column 2 — Services**
- Wedding Photography
- Pre-Wedding Cinematic Video
- Candid Photography & Video
- Traditional Photography & Video
- Maternity Photography
- Baby Photoshoot
- Fashion Photography
- Product Photography
- LED Wall on Rent
- Drone on Rent

Link only to service pages that actually exist. If a service page does not yet exist, link to the relevant enquiry/contact section or an existing service overview rather than creating a broken URL.

**Column 3 — Explore**
- About
- Gallery
- Journal
- Contact

Do not invent Careers, Privacy, or Terms pages. Keep links only if those routes/pages already exist. If legal links are required by the current project, preserve the existing destinations/modal.

**Column 4 — Contact & Locations**
- Phone: +91 93014 55577
- Email: urbanstudiojbp@gmail.com
- Location 1: Urban Studio, Samdareey Mall, Civic Centre, Jabalpur, Madhya Pradesh, India — map link: https://maps.app.goo.gl/fua9hFn5q67YVhLi8
- Location 2: Gupta Studio, Ranjhi, Jabalpur, Madhya Pradesh, India — map link: https://maps.app.goo.gl/FMnA2xDqLbD4DD6e9
- Add WhatsApp enquiry: https://wa.me/919301455577
- Business hours are not supplied. Do not invent them or display “Open now” claims.

**Newsletter:** Optional only if the project already has a real subscription backend/provider. Do not build a fake form that claims to subscribe users without storing or submitting their email. If no backend exists, omit the newsletter.

## 4.3 Footer bottom bar

- Display the current year dynamically: `© {currentYear} Urban Studio. All rights reserved.`
- Preserve existing Privacy Policy / Terms / Legal Info destinations if they exist. Do not create an empty or fake legal modal.

## 4.4 Sticky header contrast

If the current site has a sticky header, ensure it remains legible when crossing light and dark sections. Prefer a robust IntersectionObserver or existing scroll-state pattern to switch the header surface/text treatment or show a subtle gold bottom border over dark sections. Avoid flicker, layout shift, and event listeners that are not cleaned up. Respect reduced motion. Do not change the header's layout or navigation unnecessarily.

---

# 5. SEO AND EDITORIAL RULES FOR ALL SEVEN ARTICLES

## 5.1 Language and tone

- English with a natural Indian context. Do not force Hindi phrases.
- Tone: warm, knowledgeable, human, helpful, and editorial.
- Avoid robotic openings such as “In today's fast-paced world”.
- Write for couples, families, local businesses, fashion brands, and e-commerce sellers who may realistically enquire with a Jabalpur photography studio.
- Mention Urban Studio naturally; do not turn every paragraph into an advertisement.
- The author is **Urban Studio**.

## 5.2 Length and structure

- Each full article must be approximately 1,200–1,600 words. Do not produce thin summaries or outline-only posts.
- H1 must include the primary keyword near the beginning.
- Begin with a useful 2–3 sentence introduction naming the reader's question or concern and stating what the article will help them decide.
- Include at least five descriptive H2 headings; use H3 headings where helpful.
- Keep paragraphs short and easy to scan.
- Include at least one genuinely useful comparison table or checklist.
- Include at least one “Pro Tip” callout.
- Finish with a practical conclusion and a soft CTA to the relevant Urban Studio service/contact page.
- Include 3–4 FAQs at the end, with concise, helpful answers.
- Avoid keyword stuffing, repetitive headings, generic filler, and unsupported absolute claims.

## 5.3 SEO metadata and internal links

For every post:
- Primary keyword appears naturally in H1, first 100 words, one H2, meta title, and meta description.
- Use secondary keywords naturally in body copy and headings where relevant.
- Meta title maximum 60 characters (count actual characters).
- Meta description maximum 155 characters (count actual characters).
- Slug lowercase, hyphenated, concise, and keyword-relevant.
- Include 3–5 working internal links: relevant service page/contact, relevant gallery category if that route exists, and 1–2 related posts.
- All internal links must resolve. Inspect the actual project routes and build correct hrefs; do not guess route names.
- Provide Article JSON-LD and FAQPage JSON-LD generated from the visible content.
- Add canonical URL, Open Graph title/description/image, and social sharing metadata.
- Include 3–4 suggested in-body image alt texts and a featured image recommendation (description, filename, alt text).
- Alt text should describe the image, not repeat keywords unnaturally.

## 5.4 Factual accuracy and local research — mandatory

Some article topics involve changing platform rules, public locations, permissions, or aviation law. Verify these details using current primary/official sources before publishing:

- For Amazon India image requirements, use current official Amazon Seller Central India documentation where accessible. Do not copy outdated requirements from blogs or assume every category has identical image rules. Clearly distinguish general guidance from category-specific requirements.
- For Flipkart image requirements, use current official Flipkart seller documentation where accessible. Do not invent pixel dimensions, file-size limits, or image-count rules.
- For drone operations, verify current DGCA / Digital Sky / Ministry of Civil Aviation rules and relevant permissions. Explain that rules can depend on drone category, location, airspace, operator, and event permissions. Do not imply that every wedding drone flight is automatically permitted. Do not give legal advice; direct readers to check current official requirements and obtain necessary permissions.
- For Jabalpur pre-wedding locations, research real, accessible locations. Do not invent places or claim that commercial photography, tripods, drones, or lighting are permitted without official confirmation. Where permission or fees are uncertain, explicitly say to contact the site/authority before booking. Avoid publishing exact crowd/permit/entry claims without a reliable source.
- Compare the event date/season and source publication/update date when using time-sensitive information. Display an “Information checked” or “Last reviewed” date only when the agent has actually verified it.
- Cite/link official sources within the article for rules and platform specifications. Keep a compact “Sources & further reading” section on posts where regulatory or marketplace policy claims are made.
- Do not invent local venue partnerships, rates, travel allowances, or studio availability.

## 5.5 Pricing rules

- The studio has not provided confirmed service prices. Do not invent or estimate Urban Studio package prices.
- Where a price range is essential to the educational article, use explicit editorial placeholders such as `₹[confirm starting price]–₹[confirm upper range]` and visually flag the value for the site owner to replace before publishing; do not show a made-up range as an Urban Studio quote.
- Better: explain the factors that influence price and invite users to request a tailored quote.
- Do not present placeholder prices as real prices in schema, metadata, or structured product/service data.

---

# 6. THE SEVEN REQUIRED BLOG POSTS

Create all seven posts in full. Use Jabalpur as the local city. The old brief used 2025; this adapted brief uses **2026** for the current buyer's guide. Do not claim a guide is “2026” if its factual details have not been checked for 2026.

## BLOG 1 — WEDDINGS

- **Title / H1:** How to Choose the Best Wedding Photographer in Jabalpur (2026 Guide)
- **Primary keyword:** wedding photographer in Jabalpur
- **Secondary keywords:** wedding photography packages, candid wedding photographer, wedding photographer price, questions to ask wedding photographer, wedding photo delivery time
- **Angle:** Practical buyer's guide. Explain candid, traditional, and editorial/documentary styles; how to inspect a complete wedding gallery rather than only highlight images; how to compare packages by coverage days, crew size, deliverables, editing, albums, delivery timeline, travel, and backup; eight useful questions to ask before booking; budget factors (no invented Urban Studio rates); local venue/season/logistics considerations in Jabalpur; contract and payment terms; red flags; and a soft enquiry CTA.
- **Category:** Weddings
- **Suggested slug:** `choose-wedding-photographer-jabalpur`
- **Relevant service:** Wedding Photography
- **Important:** Do not invent local venue experience or claim Urban Studio has worked at a named venue unless confirmed.

## BLOG 2 — PRE-WEDDING

- **Title / H1:** 12 Pre-Wedding Shoot Locations in Jabalpur: Lighting and Best-Time Guide
- **Primary keyword:** pre wedding shoot locations in Jabalpur
- **Secondary keywords:** pre wedding shoot ideas, pre wedding outfit ideas, pre wedding shoot cost, best time for pre wedding shoot, pre wedding cinematic video
- **Angle:** A locally researched guide to 12 real Jabalpur-area locations. For each, explain the visual atmosphere, likely useful time of day, season/weather considerations, outfit direction, travel/logistics, crowd considerations, and permission checks. Use only verified places; distinguish public access from permission for commercial shoots. Do not claim drone use is allowed unless separately verified. Include a table comparing location, suitable season, suggested time, and permission status/verification note. Include cinematic video planning, shot-list ideas, and a Pro Tip about scouting.
- **Category:** Pre-Wedding
- **Suggested slug:** `pre-wedding-shoot-locations-jabalpur`
- **Relevant service:** Pre-Wedding Cinematic Video
- **Important:** Verify each location and permission details. If fewer than 12 places can be supported reliably, list only verified locations and clearly report the limitation rather than fabricating the balance.

## BLOG 3 — CANDID & TRADITIONAL

- **Title / H1:** Candid vs Traditional Wedding Photography: Which Should You Choose?
- **Primary keyword:** candid vs traditional wedding photography
- **Secondary keywords:** candid wedding photography, traditional wedding photography, hybrid wedding photography, candid vs traditional videography, wedding photography styles
- **Angle:** A fair comparison of approach, moments captured, family portraits, ceremony documentation, editing, deliverables, and cost factors. Explain pros and cons of each, why a hybrid coverage plan may suit many weddings, and how to divide coverage across mehendi, sangeet, wedding ceremony, and reception. Include a comparison table and a practical coverage-planning checklist. Do not state that one style is universally better.
- **Category:** Candid & Traditional
- **Suggested slug:** `candid-vs-traditional-wedding-photography`
- **Relevant services:** Candid Photography & Video; Traditional Photography & Video

## BLOG 4 — MATERNITY & BABY

- **Title / H1:** When to Book a Maternity Photoshoot: Maternity and Baby Photography Timeline
- **Primary keyword:** when to book maternity photoshoot
- **Secondary keywords:** maternity photoshoot outfit ideas, newborn photography session tips, baby photoshoot ideas, maternity newborn package, studio vs outdoor maternity shoot
- **Angle:** A reassuring timeline guide. Explain why many families consider the late second or early third trimester and discuss the commonly suggested 28–34 week window as a flexible planning guideline, not medical advice. Encourage the client to follow their clinician's guidance and comfort. Explain when to enquire/book, studio vs outdoor options, newborn session timing with safety and comfort first, a month-by-month baby milestone idea list, what to bring, outfit planning, and how a combined maternity/baby plan can be discussed. Never pressure parents to follow a fixed newborn window if health, recovery, or baby needs make it unsuitable.
- **Category:** Maternity & Baby
- **Suggested slug:** `maternity-baby-photoshoot-timeline-jabalpur`
- **Relevant services:** Maternity Photography; Baby Photoshoot
- **Important:** Keep advice practical and non-medical. Do not provide medical guarantees or unsafe newborn posing instructions.

## BLOG 5 — FASHION

- **Title / H1:** Fashion Lookbook Photography: What Brands Need to Know Before Booking
- **Primary keyword:** fashion lookbook photography
- **Secondary keywords:** model portfolio photography, editorial vs commercial fashion photography, fashion photoshoot preparation, lookbook photography cost, catalog photography for fashion brands
- **Angle:** A useful B2B preparation guide covering concept/moodboard, garments and styling, model/casting decisions, shot list, studio/location, lighting, crew requirements, retouched selects, catalogue-ready images, social crops, file delivery, usage/licensing rights for organic posts vs paid ads, pricing factors, common production mistakes, and an editorial-vs-commercial comparison table. Explain that usage terms should be agreed in writing; do not invent legal advice or claim ownership terms.
- **Category:** Fashion
- **Suggested slug:** `fashion-lookbook-photography-brand-guide`
- **Relevant service:** Fashion Photography

## BLOG 6 — PRODUCT

- **Title / H1:** Amazon India Product Photography Requirements: A Practical Seller's Guide
- **Primary keyword:** Amazon India product photography requirements
- **Secondary keywords:** Flipkart image guidelines, white background vs lifestyle product photography, types of product images ecommerce, product photography cost India, product photography for ecommerce
- **Angle:** Seller-focused guide. Verify current Amazon India and Flipkart official image policies. Explain main image/background rules, dimensions/file limits only when currently verified, category differences, listing image slots, zoom/detail expectations where documented, and common rejection causes. Describe seven useful image types: main, alternate angle, detail, scale/context, lifestyle, infographic (where platform policy allows), and packaging. Compare white-background and lifestyle imagery. Discuss DIY vs professional production, workflow, and cost factors without inventing Urban Studio rates.
- **Category:** Product
- **Suggested slug:** `amazon-india-product-photography-requirements`
- **Relevant service:** Product Photography
- **Important:** Treat marketplace specifications as changeable. Add official source links and a “checked on” date only after verification. Do not promise that all categories have identical image requirements.

## BLOG 7 — RENTALS

- **Title / H1:** LED Wall and Drone Rental for Weddings: Planning, Costs and Rules in India
- **Primary keyword:** LED wall on rent for wedding
- **Secondary keywords:** drone rental for wedding India, LED wall size for event, drone videography vs traditional videography, wedding LED screen drone package, DGCA drone rules India
- **Angle:** An event-planning guide. Explain LED wall sizing as a planning conversation based on venue layout, viewing distance, content, and guest seating; do not prescribe a universal guest-count-to-screen-size formula as a guarantee. Explain rental cost factors (screen size, pixel pitch, setup, operator, transport, duration, power, rigging, content playback). Explain drone rental cost factors, weather, airspace, permissions, operator credentials, safety perimeter, and venue approval. Include a current, official-source-based overview of Indian drone rules and a step-by-step permission-check workflow; do not provide an oversimplified claim that one registration/permission covers every wedding. Compare drone and ground-based videography. Add a pre-booking checklist and explain that LED + drone availability must be confirmed for the event date. End with a WhatsApp enquiry CTA.
- **Category:** Rentals
- **Suggested slug:** `led-wall-drone-rental-wedding-guide`
- **Relevant services:** LED Wall on Rent; Drone on Rent
- **Important:** Do not imply a drone flight is permitted until location, airspace, aircraft/operator requirements, and applicable permissions have been checked.

---

# 7. REQUIRED OUTPUT AND IMPLEMENTATION ORDER

Implement the feature in the existing project, not merely describe how it could be done. Work in this order:

## PART 1 — BLOG SYSTEM

1. Create a sensible folder/file structure for the blog feature that matches the current framework.
2. Implement the Journal index page with search, filters, counts, responsive cards, and empty state.
3. Implement the individual article page with breadcrumbs, TOC, metadata, article content, callouts, tables, FAQ accordion, sharing, related articles, and previous/next navigation.
4. Implement a reusable BlogCard component.
5. Implement the responsive “From the Journal” footer strip showing the latest three posts dynamically.
6. Update the existing footer with Urban Studio information and both locations in the required order.
7. Implement header contrast behavior if the existing header overlaps dark/light sections.
8. Create and populate the JSON/MDX/TypeScript data source with all seven complete articles.
9. Add SEO metadata, canonical URLs, Open Graph/Twitter tags, Article JSON-LD, FAQPage JSON-LD, and sitemap integration using the current stack.
10. Add a brief developer note explaining how to add a future post and how to update a published article.

## PART 2 — ALL SEVEN COMPLETE BLOG POSTS

For each article, include:

1. H1 title.
2. Slug.
3. Meta title (60 characters maximum).
4. Meta description (155 characters maximum).
5. Primary keyword and five secondary keywords.
6. Featured image suggestion: scene/subject, filename, and alt text.
7. Full 1,200–1,600-word article body with H1/H2/H3 hierarchy, useful table or checklist, Pro Tip callout, conclusion, and service CTA.
8. FAQ section with 3–4 questions and answers.
9. Valid FAQPage JSON-LD generated from the visible FAQs.
10. Three to five working internal links.
11. Three to four suggested in-body image alt texts.
12. Official source links and checked date for any changing platform, location-permission, or legal information.

## PART 3 — VERIFICATION AND DEPLOYMENT CHECKLIST

- [ ] Confirm all visible brand references say Urban Studio, not WARGO Studios.
- [ ] Confirm Gupta Studio is shown only as the secondary location.
- [ ] Confirm the Urban Studio address is listed before Gupta Studio.
- [ ] Confirm both map links open the correct locations.
- [ ] Confirm phone, email, WhatsApp, Instagram, Facebook, and YouTube links.
- [ ] Confirm all ten services are represented accurately.
- [ ] Confirm gallery filters use the supplied category names and order.
- [ ] Confirm all seven blog posts exist and contain full article copy, not outlines.
- [ ] Confirm every blog page has one H1, unique title/meta description, canonical URL, and social metadata.
- [ ] Verify meta title lengths (maximum 60 characters) and meta description lengths (maximum 155 characters) programmatically.
- [ ] Confirm each article has 3–5 working internal links, including a relevant service link and gallery link where a gallery route exists.
- [ ] Confirm all related-post, previous/next, breadcrumb, category, and footer links resolve.
- [ ] Validate Article and FAQPage JSON-LD syntax and ensure it matches visible page content.
- [ ] Verify all Amazon/Flipkart specifications against current official sources.
- [ ] Verify drone regulatory information against current official DGCA/Digital Sky/MoCA sources.
- [ ] Verify Jabalpur pre-wedding locations and clearly mark permission details that require direct confirmation.
- [ ] Ensure no unapproved rates, fake testimonials, awards, venue partnerships, working hours, or establishment year have been added.
- [ ] Confirm the footer dynamically displays the three latest posts.
- [ ] Confirm the sticky header remains legible over both light and dark sections.
- [ ] Test desktop, tablet, and mobile layouts.
- [ ] Test keyboard navigation, focus states, accordion controls, search, filter controls, and reduced-motion behavior.
- [ ] Check image loading, alt text, responsive sizes, lazy loading, and layout shift.
- [ ] Run the project's existing lint, type-check, and production build commands; resolve errors introduced by the change.
- [ ] Add `/blog` and all post URLs to the existing sitemap. Do not create a duplicate sitemap if one already exists.
- [ ] Add or verify Search Console indexing after deployment; do not claim indexing has occurred unless confirmed.
- [ ] Do not publish pricing placeholders. Flag them clearly for owner review before going live.

---

# 8. NON-NEGOTIABLE CONSTRAINTS

1. **Do not skip any of the seven articles.** Create all seven in full, each approximately 1,200–1,600 words.
2. Do not output outline-only articles, “coming soon” cards, lorem ipsum, or fake sample posts.
3. Do not leave WARGO Studios, `[CITY]`, `[STATE]`, `[Venue Name]`, or other original template placeholders in public-facing content.
4. Do not invent business information. Use only the verified details in Section 1 and verified external facts for research-based articles.
5. Do not invent Urban Studio prices. Clearly flag pricing placeholders for owner confirmation and prevent them from appearing as confirmed public rates.
6. Do not invent photography locations, permits, platform policies, legal rules, client stories, awards, or testimonials.
7. Do not use AI-generated portraits as if they depict Sunil Gupta. Use the supplied real portrait asset if present.
8. Do not redesign the existing website or replace its current home/gallery/service layouts. Integrate the Journal feature into the existing project and preserve current functionality.
9. Do not add broken links, nonfunctional newsletter forms, fake booking forms, or buttons with no action.
10. Do not add unnecessary dependencies, heavy animations, heavy glow, 3D tilt, or scroll-jacking.
11. Do not place the portfolio/gallery in a dark band. Keep article pages readable and light.
12. Ensure accessible semantic HTML, keyboard support, focus states, mobile responsiveness, and reduced-motion support.
13. If the project already has a corresponding component, extend or reuse it rather than creating a duplicate competing implementation.
14. If a required service page or gallery category route does not exist, link to the nearest valid existing page/section and report the missing route. Do not silently create broken hrefs.
15. Do not stop after writing a plan. Implement the system, populate the content, run checks, and then summarize the files changed, tests/build results, research sources, and any owner confirmations still required.

**Final brand reminder: The website is URBAN STUDIO. Gupta Studio is the second studio location. Sunil Gupta is the owner and photographer with 30 years of photography experience. The Urban Studio business has a 25+ year legacy.**
