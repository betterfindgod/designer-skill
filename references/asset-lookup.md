# Asset and reference lookup

Read when a job needs a real asset, a reference or a library, before making or generating one.

This file is the catalogue of where to look. Nothing here ships with the skill; read each licence before use.

Contents: Rules for this list · Before you use anything · What we have (arsenal), audited 2026-11-11 · Assets · Where to look for references · Motion and code · Component libraries · Tools · More tools · Sites to study · Other notes · More sources (not opened) · Website galleries · Audit, 2026-11-15 · More sources, unchecked · Not read yet · Parked

Compiled 2026-11-10; audited 2026-11-11 from page text.

## Rules for this list

- **A source is where to search. It never replaces a board of real references that the owner picks from.** The owner's reference picks (step 1 in SKILL.md) still come first.
- Each entry gives: a verdict (KEEP, MAYBE or DROP) and what it is good for, cost, licence if known or "not read", needs React or not, date checked, and "used on: <job>" or "not yet used".
- **Status is "Unchecked" on every entry no agent has opened for a real job.** "Date checked" says only when a tool last read its page or the GitHub API, if ever. The 2026-11-11 audit is a page read, not a job.
- When the owner sends a new link, add it the same day, marked Unchecked. A description you have not confirmed starts with "Guess:".
- An entry not used after three jobs moves to Parked at the end of this file. Parked, not deleted.
- Links and notes only. Do not download or capture sites into the skill.
- Where the 2026-11-11 notes and the older text disagree, both are kept and the row says "conflict, recheck".

## Before you use anything

- Nothing here has been proved on a job unless the row says so. The 2026-11-11 audit read home pages (and some pricing and README pages) as text summaries from a fetch tool. Nobody looked at these sites in a browser. See "Needs a real-browser look" below.
- **Almost no licence, terms or pricing page has been read.** Read so far: lucide and phosphor LICENSE files, the GSAP Standard License, the Animmaster Lib terms, the Skiper UI terms, and a few pricing pages. "Free" means the site says so. Read the licence before anything goes into client work.
- A longer list is not a better reference round. Pin down the niche first, in the owner's words. Use this list to find where to look.
- An asset beats a generated picture when the real thing must be exact, such as a logo, packaging or lettering.
- Note in the row once something here has helped or failed on a real job.

## What we have (arsenal), audited 2026-11-11

KEEP entries only, grouped by job. Each line: what, cost, works without React or not. All from page text. Licences mostly unread, so read before client use.

### Textures and backgrounds

- `backgrounds.supply`: 1,839 backgrounds, 36 animated MP4, mostly 3K PNG. 49 dollars once. Works without React (static files; shrink the PNGs). Commercial use allowed, no standalone resale.
- `grainient.supply`: 1,000+ grain, mesh and animated gradients, 4K to 12K. Price conflict (299 lifetime, 59 or 149 a year), recheck. Works without React. Commercial licence per its page.
- `craftwork.design/curated`: broad subscription of illustrations, mockups, backgrounds, fonts, icons. Free 5 a month, 149 a year, 449 lifetime. Assets work without React; templates are mostly Figma, Framer, Webflow.

### Icons and logos

- `lucide-icons/lucide`: icon set, ISC licence read. Free. Works without React (`lucide-static` SVG files).
- `phosphor-icons/core`: icons in several weights, MIT read. Free. Works without React (SVG, or `@phosphor-icons/web`).
- `svgl.app`: 676 brand logos as SVG. Free. Works without React. Each logo is its owner's trademark. For brands it lacks, use Simple Icons (CC0, `simple-icons@16.37.0` on jsdelivr).

### Mockups and packaging

- `pacdora.com`: 5,000+ packaging mockups, 3,000+ dielines, your own artwork on a 3D box or bag. Free, Lite and Pro are personal use only. A paid client job needs Business (price not confirmed). Hosted tool, exports files. Untested on exact artwork.
- `craftwork.design/curated`: also has mockups (see above).

### 3D and shaders

- `mrdoob/three.js`: the 3D base. Free, MIT. Works without React (0.160.0 from cdn.jsdelivr.net by import map, tested).
- `oframe/ogl`: small WebGL, about 29 KB. Free, Unlicense per README. Works without React.
- `paper-design/shaders`: shader effects (image dithering, halftone, grain gradient, paper texture and more). Free, Apache-2.0 (LICENSE read in the package 2026-11-11). Works without React: tested, 0.0.82 loaded from cdn.jsdelivr.net (`dist/index.js`). Version 0.0.x, pin it.
- `shuding/cobe`: 5 KB globe. Free, MIT. Works without React. For a globe only.

### Motion and scroll

- `darkroomengineering/lenis`: smooth scroll. Free, MIT. Works without React. Proved on a job.
- `greensock/GSAP`: animation, ScrollTrigger and SplitText included. Free, Standard License permits commercial use. Works without React (from memory).
- `motiondivision/motion`: small animation library. Free. Works without React (vanilla API).
- `juliangarnier/anime`: animation, timelines, SVG. Free. Works without React.
- `nolimits4web/swiper` and `davidjerleke/embla-carousel`: carousels. Free. Work without React. Embla for custom styling.

### Components

- React Bits (`DavidHDev/react-bits`): 215+ free animated parts, MIT + Commons Clause. Needs React. For study and porting by hand.

### References and inspiration

- `mobbin.com`: 600,000+ real app screens and flows. Free to join, paid plans (about 49 a month, unconfirmed). Useful for ordering and checkout patterns.
- `savee.com`: reference boards. Free to join, Pro 9 a month.
- `bpando.org`: daily branding and packaging case studies. Free to read, Plus 50 pounds a year. Strong for food packaging.
- `fontsinuse.com`: 35,000+ real uses of typefaces. Not stated, reading looks free.
- `siteinspire.com`: curated web design (2,412 agency and consultancy sites). Cost not stated.
- `itsnicethat.com`: design magazine. No paywall seen.
- `abtest.design`: 48 A/B test results. No price shown.
- `designeverywhere.co`: curated graphic design archive, packaging and food identity. Not shown.
- `viewportui.com`: 624 UI designs, 373 motion. Not stated.
- `60fps.design`: 2,140 interaction shots. Prices not shown (a PRO section exists).
- `designspells.com`: about 350 small delightful details. Free.
- `fontinlogo.com`: fonts behind famous logos. Free sign-up, Pro price unseen.
- `logosystem.co`: 1,600+ logos by shape and industry. Free to browse.
- `recent.design` (godly.website now points here): current feed of web, branding, posters, motion. Not stated.
- `cosmos.so`: build and share image boards, colour search. Free to join.
- `are.na`: collect and share reference channels. Free guest tier, Premium 7 a month.
- `basement.studio`: dark 3D studio site.

### Tools

- `squoosh.app`: shrinks images in the browser, local. Free, Apache-2.0 per its repo. Needed for every large hero and 3K+ background.
- Leaning KEEP, test first: `shaders.com` (test one effect in plain JS), Spline (Hobby plan to drop the watermark).

The 3D-for-the-web rows (mesh3d, babylon, playcanvas, needle, polygonjs, modelviewer, aframe) were read earlier on 2026-11-11 and the audit did not set verdicts for them.

### Gaps

Jobs nothing on the list covers well:

- Product photos: no KEEP entry. Only MAYBE generators (`openart.ai`, `hypra.studio`, `zawa.ai`).
- Fonts to use, especially with Arabic: no KEEP source. `fontsinuse.com` and `fontinlogo.com` only show type at work. `uifonts.app` Arabic support unknown. `youworkforthem.com` could not be read.
- Ready-made 3D models: no source on the list. `modelviewer.dev` shows a model but supplies none.
- Plain HTML/CSS/JS components: every big component library here needs React and is study only. `animmasterlib.dev` (MAYBE, 60% vanilla, paid, unseen) is the only candidate.
- Licence clarity: no asset site had its licence page read. Pacdora, craftwork and Skiper UI have terms that need a decision before client work.

### Needs a real-browser look

Quality could not be judged from text. 43 entries, in three groups.

Page was JS-rendered, title-only, blocked or offline (18):

- `youworkforthem.com` (403)
- `textures.com` (tagline only)
- `refero.design` (empty)
- `pafolios.com` (loading state)
- `on.design` (heading only)
- `bestdesignsonx.com` (title only)
- `shoot.design` (title only)
- `commercecream.com` (DNS failed)
- `boringwebsites.info` (title only)
- `adfolio.design` (429)
- `recentwork.com` (tracking pixel only)
- `searchsystem.co` (403)
- `oa.letterformarchive.org` (offline)
- `efecto.app` (tagline only)
- `unicorn.studio` (title only)
- `shadergradient.co` (description only)
- `originkit.dev` (tagline only)
- `uifonts.app` (facts missing)

Image-led or tool sites where the output was not seen (16):

- `backgrounds.supply`
- `grainient.supply`
- `creattie.com`
- `mockupcloud.com`
- `mockups.directory`
- `resourceboy.com`
- `neurascapes.com`
- `hypra.studio`
- `shapes.gallery`
- `iconly.design`
- `zawa.ai`
- `particles.casberry.in`
- `pacdora.com` (does it copy real artwork exactly)
- `craftwork.design/curated`
- `shaders.com` (plain-JS use unproven)
- `animmasterlib.dev` (no free samples)

Studio and showcase sites judged from page text or metadata only (9):

- `twomuch.studio`
- `haoqi.design`
- `basement.studio`
- `experience2026.funtech.inc`
- `unbelievablycrap.com`
- `shopify.com/editions/winter2026`
- `howtotalktowhitekidsaboutracism.com`
- `motionin.design`
- Skiper UI (components list is JS-rendered; free and premium split unknown)

## Assets

Assets matter most to a designer.

### More assets (read 2026-11-11)

| Source | Good for | Cost | Licence | Needs React | Date checked | Used on | Status |
|---|---|---|---|---|---|---|---|
| `iconly.design` | MAYBE: Not an icon pack. A reference library of real app, game and web-app icons (2,400+, updated weekly). Look-and-feel reference for app-icon styling only | Pro from 4.99 a month, weak (one inconsistent read) | Icons are "the property of their respective owners, shown for editorial and educational purposes". No licence to reuse | n/a, reference only | 2026-11-11, home page text | not yet used | Unchecked |
| `backgrounds.supply` | KEEP: Web app with 1,839 backgrounds in 41 collections, mostly 16:9 PNG about 3K, some true 4K, 36 animated MP4, 30+ new a month. | One time 49 dollars, lifetime. AI credits sold separately | Commercial use allowed, "reselling or redistributing as a standalone product is not allowed" (home page). The `/license` page was 404, not read | n/a, static PNG and MP4. 3K PNG is heavy, convert to WebP or AVIF | 2026-11-11, home page text | not yet used | Unchecked |
| `creattie.com` | MAYBE: Marketplace of Lottie animations, animated illustrations and icons, plus static (100,000+ claimed). Generic SaaS style. | Free plan. Pro 19.99 a month, 48 a year or 99 lifetime. Pro Plus 29.99 a month, 72 a year or 149 lifetime. Download limits vary | Pricing page: "covers all media used for personal and client projects". Full licence page not read | Partly. MP4, GIF, SVG, PNG need no build. Lottie JSON needs the lottie-web script tag | 2026-11-11, home and pricing page text | not yet used | Unchecked |
| `shapes.gallery` (was `shapes.framer.website`, redirects) | MAYBE: "SVG Shapes", a free copy-paste set of 70+ SVG shapes by Monika Michalczyk, click to copy or download all as zip. Small set, shapes not seen | Free | None stated. Ask the author before client use | Not needed, SVG | 2026-11-11, home page text. Page dated 2026-02-19 | not yet used | Unchecked |
| `mockupcloud.com` | MAYBE: Store of premium and some free PSD mockups: branding, stationery, packaging, apparel, devices. Examples: Void Series devices 39 dollars, Fold Series identity 49. | 18 to 59 dollars each. Full Access pass 149 on sale. "No subscriptions". Some free | On a Licenses page, `/licenses` was 404, not read | No. PSD with smart objects needs Photoshop. Exported flat images work | 2026-11-11, home page text | not yet used | Unchecked |
| `youworkforthem.com` | MAYBE: Guess: Fonts and design assets. From memory, unverified: a long-running marketplace for fonts and graphics | not read | not read | Not known | could not read: 403 on both with and without www | not yet used | Unchecked |
| `craftwork.design/curated` | KEEP: Design-asset marketplace plus inspiration section: illustrations, mockups, backgrounds, fonts, icons, and Figma, Framer, Webflow and coded templates. The inspiration section lists 13,799 items including 2,931 websites. | Free (5 premium assets a month). Quarterly 49. Yearly 149. Lifetime 449 (Black Friday banner 224). Team 299 a year for 5 | Pro downloads: commercial licence for client work, websites, apps, ads, social. A product you sell built from the assets needs an Extended licence. Files kept after cancelling (pricing page; full licence not read) | Partly. Assets yes. Templates are mostly Figma, Framer, Webflow | 2026-11-11, home and pricing page text | not yet used | Unchecked |
| `uicolors.app` | MAYBE: Tailwind colour-scale generator by Erik. Previews on cards, dashboards, shadcn/ui. Mentions an API and a Figma plugin. Output is 50-950 scales; copy the hex values as plain CSS custom properties. | Free tier. Pro exists, price not shown | Not stated | Partly. A web tool; copy hex values by hand | 2026-11-11, home page text | not yet used | Unchecked |
| `openart.ai` | MAYBE: Browser AI platform for image, video, audio and character models (Veo 3, Sora 2, Kling 3.0, Seedance 2.0, GPT Image 2, Nano Banana Pro). Duplicates tools already in use, low priority | Starter 14 a month (13 annual) 4,000 credits. Plus 34 (27) 12,000. Pro 56 (44) 24,000. Wonder 240 (175) 106,000. Free trial with daily credits | FAQ "You fully own what you create". Commercial use listed on Plus and above, not Starter. Terms page not read; third-party model terms may add limits | n/a, output files only | 2026-11-11, home and pricing page text | not yet used | Unchecked |

### Packaging and mockups

| Source | Good for | Cost | Licence | Needs React | Date checked | Used on | Status |
|---|---|---|---|---|---|---|---|
| `pacdora.com` | KEEP: Browser packaging tool. 5,000+ packaging mockups (boxes, pouches, bottles, cans), 3,000+ dielines (flat cut-and-fold outlines), a custom dieline maker, a 3D modelling tool. Upload your own design into the mockup generator | Tiers Free, Lite, Pro, Business. Prices showed as "$0" placeholders, not confirmed. AI credits 50 / 300 / 3,000 / 10,000. Old row said "Not stated"; now the tiers are known | Pricing page: Free, Lite and Pro are personal use only. Business permits commercial use and includes a reseller licence. A paid client job needs Business | n/a, hosted tool. Free exports watermarked, no 2K+ on Free, 4K and 1080p on Pro, 8K on Business, AI/PDF/DXF dieline export from Pro | 2026-11-11, home and pricing page text | not yet used | Unchecked |
| `mockups.directory` | MAYBE: A Shopify store by DirectoryTM selling its own 361 mockups, singly, in collections or bundles, with a selection free. Links to plus.directory (subscription and browser editor, not read). Not essential | Singles from 20 euros, some 30 | Links to Terms of Service, not read. Formats not stated | n/a, flat images after export | 2026-11-11, home page text | not yet used | Unchecked |
| `resourceboy.com` | MAYBE: Free graphics blog with mockups (PSD templates), fonts, textures, gradients, brushes, flyers, patterns, photos. Low use | Free items. One time payment for ad-free | "All Rights Reserved" footer plus a License link, not read. Terms per item unknown | Partly. PSD needs Photoshop | 2026-11-11, home page text. No post dates visible | not yet used | Unchecked |

Pacdora may put a client's real artwork on a 3D box or bag. Image tools rarely copy printed artwork exactly; try this first when the print must be exact and the client has print files. Untested. A paid client job needs the Business tier.

### Textures, backgrounds and images

| Source | Good for | Cost | Licence | Needs React | Date checked | Used on | Status |
|---|---|---|---|---|---|---|---|
| `textures.com` | MAYBE: Guess: Textures for 3D and Photoshop. The page showed only its tagline. From memory, unverified: free daily credits, paid tiers, owned by Adobe | Not stated (old row); not shown | not read | n/a, a site | could not read: only the tagline came back | not yet used | Unchecked |
| `grainient.supply` | KEEP: Grainy and mesh gradient library plus animated gradients and AI backgrounds. 1,000+ assets: 387 grainy, 466 smooth, 90 animated, 556 AI. Static 4K to 12K, animated 2K to 4K. | Conflict, recheck: old row 59 a year or 299 lifetime; 2026-11-11 page showed Lifetime 299 (struck from 759), Yearly Pro 59, and a "Get Pro 149 Yearly" button | "Fully licensed for your projects", commercial licence (home page; terms not read). Old row: "client work" allowed | n/a, images and MP4. 6K to 12K files need resizing to WebP | 2026-11-11, home page text | not yet used | Unchecked |
| `neurascapes.com` | MAYBE: Free AI-generated image collections, "curated by humans", each with its prompts. 12 collections of 16 to 64 images (ink, studio stories, tiny objects, isometric, 3D icons). The prompts are the useful part | Free. Maker not named | License and Terms pages linked, not read. Resolution, formats and operator not stated | n/a, images if the licence allows | 2026-11-11, home page text | not yet used | Unchecked |
| `hypra.studio` | MAYBE: Curated image platform with AI tools: Collection (thousands of images, weekly), Vision (generate in a series' style, 2 credits each), Motion (140+ loop templates), Edition (recolour, reframe, extend, upscale to 24 MP), Direction, Arpy moodboards. Moodboards and style-matched images | From 9 a month. Personal 20 Vision credits a month, Pro 100 per user, Teams per user | Links to Licensing Terms; `/licensing` was 404, so commercial rights unconfirmed | n/a, exported images and loops | 2026-11-11, home page text | not yet used | Unchecked |

### Logos and icons

| Source | Good for | Cost | Licence | Needs React | Date checked | Used on | Status |
|---|---|---|---|---|---|---|---|
| `svgl.app` | KEEP: 676 brand logos as SVG. API docs and an extensions page. | Free to download | None stated on the page. Each logo stays its owner's trademark | n/a, SVG files | 2026-11-11, home page text | not yet used | Unchecked |
| `lucide-icons/lucide` | KEEP: Open icon set (Feather fork), consistent stroke. README says 1600+ icons, About says 2000+ (inconsistent). `lucide-static` is plain SVG files. | Free | LICENSE read: ISC, Copyright 2026 Lucide Icons and Contributors; Feather-derived icons MIT. Resolves the old "GitHub could not classify it" | No (`lucide-static` or the vanilla `lucide` package, per repo page) | 2026-11-11, repo page and LICENSE text | not yet used | Unchecked |
| `phosphor-icons/core` | KEEP: SVG source for Phosphor icons in weight folders (about 1,240 names implied). The vanilla port is the separate `@phosphor-icons/web`. Weights not listed on the page (six, from memory, unverified) | Free | LICENSE read: MIT, Copyright 2023 Phosphor Icons | No (SVG, or `@phosphor-icons/web`) | 2026-11-11, repo page and LICENSE text | not yet used | Unchecked |

### Colour and file size

| Source | Good for | Cost | Licence | Needs React | Date checked | Used on | Status |
|---|---|---|---|---|---|---|---|
| `huemint.com` | MAYBE: Machine-learning colour palettes for a brand, site or graphic. The page is only a "Launch" link. Palette ideas, low priority | Not shown | not read | n/a, a tool; copy hex values | 2026-11-11, home page text, thin read | not yet used | Unchecked |
| `squoosh.app` | KEEP: Google Chrome Labs in-browser image compressor. "Images never leave your device." Every hero image and the 3K+ backgrounds need shrinking. Codec list not confirmed | Free | Repo page says Apache-2.0. Repo notes Google Analytics collects basic visitor data and image size values | n/a, produces WebP or AVIF for a plain site | 2026-11-11, home and repo page text | not yet used | Unchecked |

## Where to look for references

| Source | Good for | Cost | Licence | Needs React | Date checked | Used on | Status |
|---|---|---|---|---|---|---|---|
| `mobbin.com` | KEEP: Searchable library of screens and flows from shipped apps and sites. "Over 600,000" screens, updated weekly. Examples Dropbox, Airbnb, Duolingo, Cash App, Stripe. Search it before designing a flow | Free to join, free plan limits not shown. Paid "start at 49 a month" (from home page text; pricing page returned 403, unconfirmed) | Usage subject to licensing; terms not read | n/a, a site | 2026-11-11, home page text only | not yet used | Unchecked |
| `savee.com` | KEEP: Curated visual-reference boards, mood-board style, no ads. Claims 6 million+ references. Broad: moods, textures, 3D, type. `savee.it` redirects here (301, confirmed) | Free to join, limits not shown. Pro 9 a month, Portfolio 15, Team 12 per seat (min 2), billed yearly (pricing page read) | not read. Images are other people's work | n/a, a site | 2026-11-11, home and pricing page text | not yet used | Unchecked |
| `typographicposters.com` | MAYBE: "typo/graphic posters", a poster reference platform since 2008. Also sells books. | Browsing free. Store prices not shown | not read. Images belong to the poster makers | n/a, a site | 2026-11-11, home page text | not yet used | Unchecked |
| `h1gallery.com` | MAYBE: "Best marketing headlines on the internet", Framer-built, weekly email. Copy-led, not visual. | Free subscription. Count conflict, recheck: old row 256 headlines; 2026-11-11 read said 200+ | "All rights reserved"; terms not read | n/a, a site | 2026-11-11, home page text | not yet used | Unchecked |
| `ogfolio.com` | MAYBE: 900 Open Graph (link-preview) images, a Toolfolio product, plus an OG Image Analyzer for a URL. Useful only when making the share image | Not shown | Not shown. Images are other companies' work | n/a, analyzer not run | 2026-11-11, home page text | not yet used | Unchecked |
| `creativeboom.com` | MAYBE: Independent art and design magazine since 2009; advertising, branding, graphic design, illustration; jobs, podcasts. Very current (articles 2 and 10 Nov 2026). News-heavy. Finding studios and trends; low direct use | No paywall seen. Free newsletter | Terms link exists, not read. Editorial content is theirs | n/a, a site | 2026-11-11, home page text | not yet used | Unchecked |

Added 2026-11-10. "Page" means a fetch tool read the site's page text. "Memory" means it comes from what the writer already knew and was not checked.

| Source | Good for | Cost | Licence | Needs React | Date checked | Used on | Status |
|---|---|---|---|---|---|---|---|
| `oa.letterformarchive.org` | MAYBE: Letterform Archive's online archive of type and lettering history, browsed by people, firms, disciplines, decades, countries, formats. Offline for maintenance again on 2026-11-11 (also 2026-11-10), so no items seen. | None shown. "Support the Online Archive" links to a join page | "All images on this site are © 2026 Letterform Archive." Reference only, do not reuse | n/a, a site | could not read content: offline for scheduled maintenance, 2026-11-11 | not yet used | Unchecked |
| `peoplesgdarchive.org` | MAYBE (toward KEEP): People's Graphic Design Archive: posters, magazines, books, album covers, packaging, logos from outside the usual canon; open to contributions. About 14,000 items (estimate: 64 a page, about 230 pages). Vintage food packaging and warm bold type. Uneven scans | Free to browse. Donate link | Not stated. "Legal & Privacy" link not read. Reference only | n/a, a site | 2026-11-11, home page text | not yet used | Unchecked |
| `searchsystem.co` | MAYBE: Open it by hand. Unknown content | Not shown | not read | n/a, a site | could not read: 403 Forbidden, same as 2026-11-10 | not yet used | Unchecked |
| `bpando.org` | KEEP: BP&O (Branding, Packaging and Opinion): branding, packaging, identity and motion case studies with commentary. Very active (five posts 3 to 11 Nov 2026, e.g. Otherway for The Whisky Exchange). | Free to read. BP&O Plus 50 pounds a year or 6 a month (student option); what Plus unlocks not read | None on page. Studios' work, reference only | n/a, a site | 2026-11-11, home page text | not yet used | Unchecked |
| `fontsinuse.com` | KEEP: Archive of typography in real use, indexed by typeface, format, topic. 35,082 uses, 6,410 Staff Picks, 171 blog posts. | Not stated; reading appears free | Terms of Use linked, not read | n/a, a site | 2026-11-11, home page text | not yet used | Unchecked |
| `siteinspire.com` | KEEP: Curated web design showcase with designer and agency profiles. Counts seen: Agencies and Consultancies 2,412, Typographic 2,108, Portfolio 1,448. | Not stated; submission fees not shown | Terms not read | n/a, a site | 2026-11-11, home page text | not yet used | Unchecked |
| `muz.li` | MAYBE: Muzli, design inspiration feed and new-tab extension; aggregates Dribbble, Behance, Awwwards; also a palette generator. Plans: PRO, Me, MCP (new, may matter for tooling), Enterprise. Aggregator, second-hand, filler-heavy. Low priority | Not shown | Terms linked, not read | n/a, a site | 2026-11-11, home page text | not yet used | Unchecked |
| `itsnicethat.com` | KEEP: Creative-industry magazine since 2007: design, illustration, photography, art, film, advertising; new-talent showcase, jobs. Current (articles 12, 15, 26 Oct 2026). Source for studios and recent work | No paywall seen. Free newsletter | Terms linked, not read | n/a, a site | 2026-11-11, home page text | not yet used | Unchecked |
| `steep.design` | MAYBE: 1,202 Instagram story ads (by Oimachi) by category and brand (Fashion 134, Simple 114, 3D 77; Fiverr, Nike, Sonos). Narrow. | None shown | Terms linked, not read. Ads are brands' work, reference only | n/a, a site | 2026-11-11, home page text | not yet used | Unchecked |
| `abtest.design` | KEEP: 48 A/B test results from known apps (trials, paywalls, pricing, onboarding, checkout), page dated 27 Sep 2026. E.g. Duolingo decoupled streaks (+40%). Small but concrete. Other products' numbers may not transfer | None shown | None shown | n/a, a site | 2026-11-11, home page text | not yet used | Unchecked |
| `gallereee.com` | MAYBE: Curated gallery of portfolio websites, hand-picked, updated weekly. Also a free template (Refined) and premium templates via Holygrid. Studio-site style more than shop style | Gallery free. Premium template prices not shown | Terms not shown | n/a, a site. Templates likely Framer or Webflow, not verified | 2026-11-11, home page text | not yet used | Unchecked |
| `recentwork.com` | MAYBE: Open it by hand. Unknown content | Not shown | not read | n/a, a site | could not read: fetch returned only a tracking pixel and a "Do Not Sell or Share" link, same as 2026-11-10 | not yet used | Unchecked |
| Design Everywhere, `designeverywhere.co` | KEEP: "A curated archive of graphic design from around the world", tagged by studio, city, discipline (identity, logo, packaging). About 170 entries (work IDs to WK-171, inference). Examples Milkshake, Graza, Nudo Noodle. Newest seen 2025, slowish. Address now confirmed | No prices. Join and Log In offered | Terms of Use and Privacy linked, not read | n/a, a site | 2026-11-11, home page text | not yet used | Unchecked |
| `visuelle.co.uk` | MAYBE (toward KEEP): UK graphic design blog since 2007 by David Bennett: branding, typography, editorial, digital, motion; print edition; podcast. Current (Oct to Nov 2026). | None shown | None stated; submissions by email | n/a, a site | 2026-11-11, home page text | not yet used | Unchecked |
| `theindex.website` | MAYBE: Curated index of design studios, designers and type foundries with filters. A real, live site. 83 studios (55 graphic design, 17 type design). Examples Concrete, Instrument, 25AH. Small | None. Subscribe link | No terms seen | n/a, a site | 2026-11-11, home page text | not yet used | Unchecked |

`savee.it` redirects to `savee.com` (confirmed 301). `headers.club` is in Parked.

### Web and interface (read 2026-11-11)

| Source | Good for | Cost | Licence | Needs React | Date checked | Used on | Status |
|---|---|---|---|---|---|---|---|
| `recent.design` (was `godly.website`, which redirects here) | MAYBE: Godly is now the same site as Recent. See the `recent.design` row below under boards. Merge | See that row | Not shown | n/a, reference only | 2026-11-11, redirect read live | not yet used | Unchecked |
| `landdding.com` | MAYBE: Daily web-design showcase; designers submit sites and the community upvotes. Categories for templates, blogs, advertising. Mixed quality. | Browsing free. Submission terms not read | not read | n/a, reference only | 2026-11-11, home page text | not yet used | Unchecked |
| `supahero.io` | MAYBE: Handpicked library of website hero sections. Banner says it is now part of ScreensDesign (a UX app library), so it may be less maintained on its own. | Not shown | not read | n/a, reference only | 2026-11-11, home page text | not yet used | Unchecked |
| `footer.design` | MAYBE: "The only footer gallery on earth", filterable by style. 66 pages of footers, page 1 showed 13 (Lantern, Vansita, Tactile UI), one sponsored. Each links out. Useful only when a footer is being designed | Not stated | None shown. No dates | n/a, reference only | 2026-11-11, home page text | not yet used | Unchecked |
| `refero.design` | MAYBE: Guess: Interface research library. Title and tagline say UI/UX design inspiration; the page rendered empty (probably JS or login) | Not shown | Not shown | n/a | could not read: content did not load | not yet used | Unchecked |
| `viewportui.com` (was `viewport-ui.design`, 301 redirect) | KEEP: Curated UI gallery by Fer and Eryc since 2023. 624 designs (Motion 373, Component 332) sorted by kind, font, style, industry. Examples "Stamps in motion", "3D card effect". Active (page dated 13 Oct 2026). | Not stated | None stated | n/a, reference only | 2026-11-11, home page text | not yet used | Unchecked |
| `commercecream.com` | MAYBE: Guess: Shop websites | not read | not read | Not known | could not read: DNS lookup failed on commercecream.com and www. Might be temporary or dead. Retry before dropping | not yet used | Unchecked |
| `brutalistwebsites.com` | MAYBE: Curated list of rough, deliberately raw websites (RAW Magazine, NES.css, Logic Magazine). Entries mention 2018 and 2019 events, so content looks old. | No price. Submissions by email | None shown | n/a, reference only | 2026-11-11, home page text | not yet used | Unchecked |
| `pafolios.com` | MAYBE: Guess: Portfolios. Design portfolio examples with Directory, Case studies, Submissions (by Trong). Page showed only "Loading portfolios..." | Not shown | Not shown | n/a | could not read: content is JS-rendered | not yet used | Unchecked |
| `60fps.design` | KEEP: Curated UI and UX animation and interaction details from iOS and web apps. 2,140 shots, 499 apps, 96 app sites, 83 motion items, 67 storyboards, 32 snippets (whether snippets are code was not checked). Metadata dated 2 Nov 2026. | No prices shown; a PRO section exists. Weekly newsletter | None stated. Terms not read | n/a, reference only | 2026-11-11, home page text | not yet used | Unchecked |
| `motionin.design` | MAYBE: Not motion-design references. The page titles itself "Motion": 48+ interactive web-section demos (Aperture photo wall, Cabinet arcade portfolio, Atlas globe), each with a "Copy Prompt" to build with AI tools. Categories Portfolio, Hero, Interactive, Product Showcase, Immersive. | Free and paid items (filter All/Free/Paid); no prices read | None shown. Check the licence of any free item first | Unclear. Prompts generate code; demos may be React. Not verified | 2026-11-11, home page text. "New" badges, no dates | not yet used | Unchecked |
| `designspells.com` | KEEP: About 350 numbered small delightful design details (animation, easter eggs, skeuomorphic), run by Chester and Duncan. E.g. iPod on Apple Music's 404 page. | Free browsing. Sponsorship paid, no rates | Only "© 2026 Design Spells" | n/a, reference only | 2026-11-11, home page text | not yet used | Unchecked |

### Graphic, type and logo (read 2026-11-11)

| Source | Good for | Cost | Licence | Needs React | Date checked | Used on | Status |
|---|---|---|---|---|---|---|---|
| `fontinlogo.com` | KEEP: Identifies the typefaces behind famous brand logos, plus fonts in film, TV, anime and game titles. Logo library, fonts index, industry pages (58 technology brands). Examples Netflix (Bebas Neue), Adidas. Active (posts Nov 2026). | Free sign-up. A Pro and Pricing page exists, prices not seen | None shown beyond Privacy link. Font licences belong to each font | n/a, reference only. Fonts need their own licence and webfont route | 2026-11-11, home page text | not yet used | Unchecked |
| `logosystem.co` | KEEP: Free logo inspiration with an AI moodboard generator and app icons. 1,600+ logos, wordmarks, symbols, animated logos; filter by style, colour, shape, industry. | Browsing free. Sponsor spots 400 euros a month | Logos belong to their brands; inspiration only, check the source before reuse | n/a, reference only | 2026-11-11, home page text | not yet used | Unchecked |
| `swissted.com` | MAYBE: Not a gallery of freebies. A Shopify print shop of Swiss-style rock and punk concert posters, 150 items. Reference only | Prints from 60 dollars each | All Rights Reserved. Not usable as assets | n/a | 2026-11-11, home page text | not yet used | Unchecked |

### Boards and collections (read 2026-11-11)

| Source | Good for | Cost | Licence | Needs React | Date checked | Used on | Status |
|---|---|---|---|---|---|---|---|
| `on.design` | MAYBE: Unknown. Only the heading "Design, together — again." came back | Not shown | Not shown | Not known | could not read: little content rendered | not yet used | Unchecked |
| `wonderlist.design` | MAYBE: Not a board. A paid shop of ready-to-develop website designs as editable Figma files. 127 designs, 1,137 unique pages (SaaS 53, Portfolio 30, Agency 21). | One time Lite 329, Pro 599, Business 999 (50% off banner). Icons, logos, mockups free | Images and fonts described as MIT (by the page only); unlimited projects; single-user on Lite and Pro, multi-user on Business. Full licence not read | No code. Figma files, rebuild by hand in HTML and CSS | 2026-11-11, home page text | not yet used | Unchecked |
| `recent.design` | KEEP: Design-inspiration feed (where `godly.website` now points). Categories Web Interface, Branding, Motion, Illustration, Posters, Print, Launch Videos, Websites, App Icons; plus tools, skills, jobs. Current, strong on branding and motion. | Not stated. Sponsored placements in the feed | None shown | n/a, reference only | 2026-11-11, home page text | not yet used | Unchecked |
| `cosmos.so` | KEEP: Visual inspiration platform: find and organise images, colour search, collections, similar-element search, collaboration, web clipper, "Hide AI" option, a shop section. Polished. A place to build and share moodboards | "Join for free". Paid plans not listed | Terms, Privacy, Copyright links exist, not read. Images belong to their owners | n/a, a board tool | 2026-11-11, home page text | not yet used | Unchecked |
| `are.na` | KEEP: Collect and organise photos, notes, files and webpages in channels. 15 years old, no ads or algorithm. Public channels, open API. Reference boards, searching other people's channels | Free Guest tier. Premium 70 a year or 7 a month. Supporter 120 a year | Terms and DMCA pages linked; no content licence. Content owned by contributors | n/a. The API could feed a page but is not needed | 2026-11-11, home page text | not yet used | Unchecked |
| `designbookmark.com` | MAYBE: Free directory of design tools, sites and resources. About 2,685 items in 59 categories; 78 added this week. Many listings sponsored, so partly adverts. General tool hunting | Free. Many listings sponsored | None shown | n/a | 2026-11-11, home page text | not yet used | Unchecked |
| `bestdesignsonx.com` | MAYBE: Guess: Showcase of designs posted on X. Title only: "Best Designs On X.com" | Not shown | Not shown | Not known | could not read: title only | not yet used | Unchecked |
| `inspora.design` | MAYBE: Curated archive of recent visual design inspiration in Websites and Logos sections (Web, Branding, Motion, 3D filters). Latest feed of 16 posts with creator credits. No dates; similar to Recent. | Not stated. Sponsor link; sign-in to save | Privacy link only | n/a | 2026-11-11, home page text | not yet used | Unchecked |
| `shoot.design` | MAYBE: Guess: App screenshot and icon inspiration (title: "App Screenshot & Icon Inspiration"). Not site design | Not shown | Not shown | Not known | could not read: title only | not yet used | Unchecked |

## Motion and code

Star counts and push dates are from the GitHub API on 2026-11-10. Licences and the rest were checked 2026-11-11 from README or home pages; no LICENSE file text was opened for any row below. "No React" is from memory unless the row says tested or script tag.

| Source | Good for | Cost | Licence | Needs React | Date checked | Used on | Status |
|---|---|---|---|---|---|---|---|
| `darkroomengineering/lenis` | KEEP: Smooth scroll. Dependency-free, wraps native scroll so sticky and anchor links keep working. Script tag from unpkg (`lenis.min.js` plus `lenis.css`), version 1.3.27. Touch smoothing off by default; `syncTouch` is flagged unstable below iOS 16. | Free, open source | MIT (README) | No, tested | 2026-11-11, README. GitHub API 2026-11-10: 17,175 stars, last push 2026-10-29 | one job | Checked |
| `greensock/GSAP` | KEEP: The standard animation engine, owned by Webflow. Pricing page: "100% free for all users", ScrollTrigger, SplitText, Flip, MorphSVG listed. Best timeline, scroll and text-split toolkit for hero sequences. | Free, no paid plans shown | Conflict, recheck: old row "None per GitHub, text not read". The Standard License page (read) permits commercial use at no charge; bans use in a visual no-code animation builder that competes with Webflow, and reverse engineering | No (from memory; script tag or CDN not verified on this read) | 2026-11-11, pricing and licence page text. GitHub API 2026-11-10: 30,397 stars, last push 2026-11-04 | not yet used | Unchecked |
| `motiondivision/motion` | KEEP: Formerly Framer Motion; free animation library for React, JavaScript and Vue. Layout, scroll, gesture, spring; mini `animate` about 3.2 kb. A separate Motion+ exists, price not shown. Small alternative to GSAP | Core free. Motion+ price not shown | "Free and open source"; licence name not on page (old row: MIT per GitHub) | No (vanilla JS API listed; script-tag use not verified) | 2026-11-11, home page text. GitHub API 2026-11-10: 35,044 stars, last push 2026-11-10 | not yet used | Unchecked |
| `juliangarnier/anime` | KEEP: Plain JS animation engine, now v4. Timelines, Scroll Observer, SVG morph, line draw, motion path, stagger, draggable springs. Full library 24.5 KB, modular. Text splitting not mentioned. | "100% free", sponsor funded | Not on page (old row: MIT per GitHub) | No | 2026-11-11, home page text. GitHub API 2026-11-10: 74,478 stars, last push 2026-11-02 | not yet used | Unchecked |
| `locomotivemtl/locomotive-scroll` | MAYBE: Scroll library for viewport detection, animation and parallax, now built on Lenis, so Lenis already covers smooth scroll. Data-attribute driven, ES module. Only for its parallax layer | Free | MIT (README) | Partly. ES module, no CDN shown; needs a bundler or local copy | 2026-11-11, README. GitHub API 2026-11-10: 8,899 stars, last push 2026-11-06 | not yet used | Unchecked |
| `swup/swup` | MAYBE: Page-transition library for server-rendered sites. v4; plugins (scroll, preload, progress bar, forms, accessibility), themes (fade, slide, overlay). Multi-page sites only; skip single page | Free | Not on page (old row: MIT per GitHub) | Likely no; targets multi-page static sites. CDN use not verified | 2026-11-11, home page text. GitHub API 2026-11-10: 5,252 stars, last push 2026-11-03 | not yet used | Unchecked |
| `barbajs/barba` | MAYBE (lean DROP in favour of swup): Page-transition library, same job as swup. Home page shows no version, licence or requirements. Slower than swup | Free (old row) | Not read (old row: MIT) | Not verified | 2026-11-11, home page text. GitHub API 2026-11-10: 12,996 stars, last push 2024-12-02 | not yet used | Unchecked |
| `theatre-js/theatre` | MAYBE: Animation library with a visual studio editor (sequence editor, dope sheet, graph editor). Works with plain JS, three.js, R3F, HTML, CSS, SVG. Quiet repo | Free | Not on page (old row: Apache-2.0) | Partly. Plain-JS guides exist; the studio needs a bundler; not verified | 2026-11-11, home page text. GitHub API 2026-11-10: 12,965 stars, last push 2024-08-14 | not yet used | Unchecked |
| `shshaw/Splitting` | MAYBE: Microlibrary that splits text into words and chars as spans with CSS variables. Small and stable. GSAP SplitText is now free and does the same; use only without GSAP | Free | MIT (README) | No (plain script; no CDN stated) | 2026-11-11, README. GitHub API 2026-11-10: 1,757 stars, last push 2024-06-19 | not yet used | Unchecked |
| `airbnb/lottie-web` | MAYBE: Plays After Effects animations exported as JSON (Bodymovin). Mature, heavy-ish; only useful if an animator supplies Lottie files. npm and cdnjs script | Free | MIT (README) | No | 2026-11-11, README. GitHub API 2026-11-10: 32,393 stars, last push 2025-09-01 | not yet used | Unchecked |
| `rive-app/rive-wasm` | MAYBE: Rive runtime (JS and WASM) for interactive animations; the editor is the paid product. Interactive icons or mascots if someone builds .riv files. Not on the critical path | Runtime free. Editor: Free 0 (splash screen on exports, 3 files, 3 hosted pages expiring in 3 days), Cadet 9 per seat a month, Voyager 32, Enterprise 120 (yearly). Cadet removes the splash | Runtime MIT, "no runtime fees, no royalties" (pricing page). Commercial use of the free editor plan not stated | No in principle (`@rive-app/canvas`); README showed no vanilla example, unverified | 2026-11-11, README and pricing page. GitHub API 2026-11-10: 1,021 stars, last push 2026-11-10 | not yet used | Unchecked |
| `mrdoob/three.js` | KEEP: The standard JS 3D library, revision r187. Showcase: Bruno Simon's portfolio, NASA Solar System. | Free | MIT (old row; the home page did not state it) | No via import map (from memory, unverified on this read) | 2026-11-11, home page text. GitHub API 2026-11-10: 118,013 stars, last push 2026-11-10 | not yet used | Unchecked |
| `oframe/ogl` | KEEP: Minimal WebGL library, ES6 modules, zero dependencies, about 29 KB minzipped. Import from local copy, jsDelivr, unpkg or Skypack. | Free | Conflict, recheck: old row "None per GitHub, text not read". README says Unlicense (public domain) | No | 2026-11-11, README. GitHub API 2026-11-10: 4,754 stars, last push 2025-04-13 | not yet used | Unchecked |
| `pixijs/pixijs` | MAYBE: 2D WebGPU and WebGL renderer, v8. Overkill for marketing sites unless doing a 2D particle or sprite scene. The page states no licence | Free | Not on page (old row: MIT) | No in principle (from memory, unverified) | 2026-11-11, home page text. GitHub API 2026-11-10: 48,662 stars, last push 2026-11-10 | not yet used | Unchecked |
| `shuding/cobe` | KEEP (for the one use it fits): Tiny WebGL globe, about 5 KB, no dependencies. `createGlobe(canvas, options)`, markers and arcs by lat and long, colour options. | Free | MIT (README) | No | 2026-11-11, README. GitHub API 2026-11-10: 6,055 stars, last push 2026-09-22 | not yet used | Unchecked |
| `paper-design/shaders` | KEEP: Zero-dependency canvas shader library for backgrounds and shape or text masks. Named in README: MeshGradient, DotOrbit. Vanilla `@paper-design/shaders` and React `@paper-design/shaders-react`. Version 0.0.x, maintainers warn of breaking changes, pin it. | Free | Apache-2.0 (README); keep LICENSE and NOTICE on redistribution | No (vanilla package; needs npm or a local copy, no CDN stated) | 2026-11-11, README. GitHub API 2026-11-10: 3,946 stars, last push 2026-11-09 | not yet used | Unchecked |
| `tsparticles/tsparticles` | MAYBE: Particle, confetti and fireworks library. CDN or npm. Presets: bubbles, confetti, fire, fireworks, snow, stars. | Free | MIT (README) | No | 2026-11-11, README. GitHub API 2026-11-10: 9,080 stars, last push 2026-11-10 | not yet used | Unchecked |
| `splinetool/react-spline` | MAYBE (lean DROP): React component embedding scenes made in the Spline editor. Scenes can be self-hosted as `.splinecode`. Only if a Spline-built scene is wanted; the three.js route is more controllable | Spline plans: Free 0 (web exports watermarked), Hobby 15 a month (12 yearly), Pro 30 (25), Max 70 (60), Enterprise custom. Hobby and up remove the watermark. Free-plan commercial use not stated | Package MIT. Scenes are bound to Spline's plan terms, not read | Yes for this package. Plain use goes through `@splinetool/runtime`, not verified | 2026-11-11, README and pricing page. GitHub API 2026-11-10: 1,430 stars, last push 2026-11-05 | not yet used | Unchecked |
| `nolimits4web/swiper` | KEEP: Touch slider, v14.4.0 released 2026-10-30. JS, React, Vue, Web Components; RTL, multi-row, effects, lazy load, parallax. Most popular, heaviest of the three carousels. | Free | Not on page (old row: MIT) | No (JS or web component version; CDN not shown on page) | 2026-11-11, home page text. GitHub API 2026-11-10: 41,908 stars, last push 2026-10-30 | not yet used | Unchecked |
| `davidjerleke/embla-carousel` | KEEP: Lightweight carousel with plugins (Autoplay, Auto Scroll, Fade, Wheel Gestures). Module and CDN setup guides. Latest 9.0.0-rc04, stable 8.6.0. | Free | Not on page (old row: MIT) | No (CDN guide exists) | 2026-11-11, home page text. GitHub API 2026-11-10: 8,468 stars, last push 2026-11-01 | not yet used | Unchecked |
| `Splidejs/splide` | MAYBE: Small accessibility-focused TypeScript carousel, dependency-free, 29 kB (12 kB gzipped); extensions Auto Scroll, Intersection, Video, Grid. Version 4. Redundant next to Swiper and Embla | Free | MIT (page) | No (CDN not mentioned on page) | 2026-11-11, home page text. GitHub API 2026-11-10: 5,369 stars, last push 2024-07-08 | not yet used | Unchecked |
| Animmaster Lib, `animmasterlib.dev` | MAYBE: A paid pack of ready-made animated UI components, not a runtime library. 300 components in 14 categories (Scroll 71, Sliders 25, Hero 24, 3D 23, Navigation 21, Hover 21, Mouse 21, WebGL Shaders 19, Text 18, Page Transitions 14, SVG 11, Background 10, Grid 10, Physics 10). About 60% HTML/CSS/JS, 30% React, 10% Next.js. Identification about 80% sure from spelling and search. A shortcut pack to read and adapt, not a dependency. Launched about July 2026; no independent reviews seen; no free samples, so quality is unverifiable without buying | One time, lifetime. Junior 3. PRO 4.99 (shown 50% off 10): the 300 components plus Junior. Premium 8 (70% off 20): PRO plus templates, configs, future updates. Discounted-from prices look like a launch promo. Pricing page was 404 | Terms read (`/terms`): non-exclusive, non-transferable licence for personal and business work; commercial client projects allowed; source modification allowed; no redistribution, resale, file sharing or bundling into another UI library or template. Fine for client sites | Partly. About 60% vanilla. A search result said it uses GSAP; its home page did not mention it, unverified | 2026-11-11, home page and terms text | not yet used | Unchecked |

Lenis is the one entry proved on a job, where it made scrolling noticeably smoother. Version 1.3.27: its package says MIT, and the minified file is about 19 KB. By default it does nothing on touch screens. To smooth a phone, set `syncTouch: true`, which its own notes call possibly unstable before iOS 16. Keep it out of nested scrolling areas such as sheets and tab rows.

Shaders, Spline, particles and gradient packs tend towards a dark, glowing software look. Check that against the brief before reaching for them.

### 3D for the web (read 2026-11-11; "Guess:" marks what is unconfirmed)

None used on a job. The 2026-11-11 audit skipped these seven rows, so they have no verdict word yet.

| Source | Good for | Cost | Licence | Needs React | Date checked | Used on | Status |
|---|---|---|---|---|---|---|---|
| `mesh3d.gallery` | Curated gallery of Three.js, WebGL and AI 3D websites. Inspiration only, no assets | Not stated | Not stated | n/a, a site | 2026-11-11, page text | not yet used | Unchecked |
| `babylonjs.com` | Free open-source web 3D engine (WebGL and WebGPU) with Playground, Node Material Editor, Sandbox. An alternative to three.js; GLB loading not read on page | Free (page) | Apache-2.0 (GitHub API; LICENSE text not read) | Not established; likely no, unverified | 2026-11-11, page text | not yet used | Unchecked |
| `playcanvas.com` | Open-source engine (WebGL2, WebGPU) plus online Editor with free hosting; GLB not read on page | Engine and free tier free (unlimited public projects, 1GB). Personal and Organization plans paid, prices not seen | MIT (page and GitHub API) | No, React optional (page mentions it) | 2026-11-11, page text | not yet used | Unchecked |
| `needle.tools` | Needle Engine on three.js: export from Unity or Blender, or code; Needle Cloud hosting; glTF supported | Hobby free, non-commercial, Needle branding. Pro EUR 49 per seat per month billed annually (EUR 588), needed for commercial use | Needle terms, EULA not read; no SPDX licence on GitHub support repo | No (works with plain three.js per pricing page) | 2026-11-11, page text | not yet used | Unchecked |
| `polygonjs.com` | Node-based procedural 3D editor in the browser; exports web app and glTF/STL/3MF | Polygon Web 25/month or 200/year; Perpetual 495 (currency as shown on page); free live demo | GitHub repo MIT (API); relation to the paid product not established | Not stated | 2026-11-11, page text | not yet used | Unchecked |
| `modelviewer.dev` | Google's `<model-viewer>` web component: shows a GLB with orbit and phone AR from one HTML tag (module script tag seen on page). An SVG logo must be extruded to GLB first | Free (known; page silent) | Apache-2.0 (GitHub API; LICENSE text not read) | No, a web component | 2026-11-11, page text | not yet used | Unchecked |
| `aframe.io` | HTML-tag framework for 3D, VR and AR scenes (entity-component). VR focus; brings its own three.js | Not stated (known free) | MIT (GitHub API; LICENSE text not read) | Not stated; likely no, unverified | 2026-11-11, page text | not yet used | Unchecked |

## Component libraries

These need React unless the row says otherwise. On a plain HTML site they are for study, not pasting.

| Source | Good for | Cost | Licence | Needs React | Date checked | Used on | Status |
|---|---|---|---|---|---|---|---|
| Kitchen, `dqnamo.com/kitchen` | MAYBE: Idea source only. A showcase of 15 small UI experiments by one author (dqnamo), each on its own page: Tactile Button, Scramble Text, Receipt Printer, Cassette Audio Player, Hold to Confirm, Magnetic Drop Zone, Ticket, Stamp, Playing Cards, Iridescent Foil, Animated Signature, Logo Trace Loader, Scroll Fade List, Advanced Model Selector, Dynamic Button. Check receipt and hold-to-confirm against the client's rules. Tiny; date not shown | Conflict, recheck: old row "Free to copy"; not shown on the 2026-11-11 index page | Not stated | Probably yes (old row: Yes; Stamp mentions "custom React content"); framework not stated | 2026-11-11, page text | not yet used | Unchecked |
| React Bits, `DavidHDev/react-bits`, 51,618 stars | KEEP: Animated React and Next parts, copy-paste, 4 variants each (JS or TS, CSS or Tailwind). README: "215+ free animated components" (backgrounds 63, components 48, animations 38, text animations about 34, micro 34). Old claim "largest open-source library" not re-confirmed. Best free pool of effect ideas; many backgrounds are WebGL or canvas code that can be ported by hand. Reference, not drop-in | Free | Conflict, recheck: old row "Non-standard"; README says "MIT + Commons Clause". Commons Clause forbids selling the software itself; read the exact text before client use | Yes. The CSS-only variant helps study | 2026-11-11, repo README. GitHub API 2026-11-10 for stars | not yet used | Unchecked |
| Magic UI, `magicuidesign/magicui`, 23,185 stars | MAYBE: Study only. Animated landing-page parts (React, Tailwind, Motion). Site says 150+ free components and effects. Pro at `pro.magicui.design` has 50+ blocks and templates. Marquee, orbiting and beam effects, bento. | Free. Pro price not shown (`/pricing` returned 404) | MIT (repo) | Yes | 2026-11-11, home page and repo text | not yet used | Unchecked |
| Cult UI, `nolly-studio/cult-ui`, 7,068 stars | MAYBE: Study only. Animated React parts for shadcn projects (Tailwind, Motion) by Nolly Studio. README: 150+ components. Smaller and quirkier than Magic UI | Free. Cult Pro exists (old row, not re-read) | MIT | Yes | 2026-11-11, repo text | not yet used | Unchecked |
| Skiper UI, `skiper-ui.com` | MAYBE: Study only; do not pay 129 for a plain-HTML project. About 106 "un-common" animated React parts, mostly recreations of famous site effects, by one author (Gxuri). Install by `npx shadcn add`. Relevant to a site: image reveal, image cursor trail, hover members, scroll and drag pieces. Many are app patterns (token swap, country dialog). | Premium 129 once. Exclusive 549 once, "Coming Soon". Conflict, recheck: old row "Some free"; the home page showed 1 free of 8, and 2 free of 12 sampled, so the free share looks small. Full split not known (list page is JS-rendered) | Terms (2025-09-07) say "personal use" and ban republishing and selling; silent on commercial and client use. The free part read carries a file comment: free for personal and commercial use, attribution required for the free version. Premium client use unconfirmed | Yes. Files are .tsx using framer-motion, tailwind-merge, lucide-react, some gsap | 2026-11-11, home page, sitemap, terms and two part pages | not yet used | Unchecked |
| Aceternity UI, `ui.aceternity.com` | MAYBE: Study only. React and Next landing-page parts, blocks and templates (Tailwind, Motion), shadcn CLI, MCP available. 118+ free parts, 183+ blocks, 17 templates, 5 landing pages. Polished but the recognisable dark, glow, spotlight "Aceternity look", overused. | Parts free. Pro: 1 year 169 (struck from 249), Lifetime 199 (from 299), Team 1,590 (from 1,990), all one time | Not on the pricing page. Commercial and refund answers are on separate pages, not read | Yes | 2026-11-11, home and pricing page text | not yet used | Unchecked |
| 21st.dev, `21st.dev`. `serafimcloud/21st`, `21st-dev/magic-mcp` | MAYBE: Community registry of React and Tailwind parts, templates, shadcn themes, shaders, gradients, copied via shadcn CLI; "21st AI" paid generator. "12,000+" claimed. Huge and uneven; best as a visual search of how people build X. | Browsing free. 2 free copies a day. Membership for unlimited. 21st AI paid with credits. Prices not shown | Not stated; "check each component's page", authors differ | Yes. Code and live previews can be read for free | 2026-11-11, home page text | not yet used | Unchecked |
| Originkit, `originkit.dev` | MAYBE: "Free animated component library for modern websites" was the only line readable. Count, categories, pricing, licence and framework not established | Conflict, recheck: old row "Free. Agent fetch needs a free key, 10 parts a day"; not confirmed | Not established (old row: not found, React or Framer) | Not established (old row: Yes) | could not read beyond the tagline: `/components` 404, home truncated. Old claim "805 Components" not confirmed | not yet used | Unchecked |
| Motion Primitives, `ibelick/motion-primitives`, 6,927 stars | MAYBE: Study only. Animated kit on Motion and Tailwind, marked beta, docs at motion-primitives.com. Text effects, transitions, accordion, cursor. Few commits, may be quiet | Free | MIT | Yes | 2026-11-11, repo text | not yet used | Unchecked |

Kitchen has parts that behave like real objects: a receipt printer, a ticket, a stamp, a cassette player, hold-to-confirm. Check each against the client's rules.

## Tools

| Source | Good for | Cost | Licence | Needs React | Date checked | Used on | Status |
|---|---|---|---|---|---|---|---|
| `efecto.app` | MAYBE: Not verified. The tagline "Where Humans & Robots Design Together" was all that came back. Old claims, not re-confirmed: design canvas by Pablo Stanley for AI agents, artboards, layers, 66 agent tools, designs stored as JSX and Tailwind. Trying it installs an agent connection, so it needs the owner's yes | Old row: Free, not re-confirmed | not read | Not established (old row: stores designs as JSX) | could not read beyond the tagline, 2026-11-11 | not yet used | Unchecked |
| `zawa.ai` (was `x-design.com`) | MAYBE: AI brand kit and image and video generator by Starii Technology Pty Ltd, with apps. Logo and brand design, posters and flyers (restaurants, cafes, retail; editable layers), menu and packaging mockups, image tools (upscale, background removal, product photography), video tools. Models listed: Seedream 5.0, GPT-Image 2, Nano-Banana Pro, Veo 3.1, Sora 2. Output quality unproven | Free start, no card. Plan prices not on home | Commercial use not stated on home. Terms and Refund pages not read | n/a, hosted tool, outputs files | 2026-11-11, home page text | not yet used | Unchecked |
| `bindr.cc` | MAYBE: Client workspace for freelancers: files, versions, pixel-pinned feedback, approvals, moodboard canvas, share controls (watermark, expiry). A workflow tool, not an asset source | Free 0 (5 projects, 5 GB). Pro 15 a month. Agency 20 a month. Yearly 20% off | No terms page on home; privacy link only | n/a | 2026-11-11, home page text | not yet used | Unchecked |
| `shaders.com` | MAYBE (leaning KEEP; test one effect in plain JS before relying): Free open-source npm library of WebGPU shader components (backgrounds, overlays, effects), "hundreds", plus paid Shaders Pro (curated shaders, visual editor, MCP). Imports for react, vue, svelte, solid; "JS" listed but no plain-JS example shown. | Library free. Pro is a paid subscription, price not shown; exporting code from Pro shaders needs Pro | "Open-source", licence not named | Partly. Plain-JS use claimed but unproven; WebGPU fallback not stated; would need a bundle or an ES-module CDN. Old row said "No, per its page" | 2026-11-11, home page text | not yet used | Unchecked |
| `particles.casberry.in` | MAYBE: Browser WebGL "AI Particle Simulator" by Casberry India. 3D particle swarms from text, drawings, images or models, up to 50,000 particles (v2 notes claim 100,000), gesture controls. Exports Vanilla JS, React, Three.js or a standalone single-file WebGL template; PLY, GLB, OBJ; image; video to 4K. Confirm terms with the author first | Not mentioned | Not mentioned | No for the vanilla JS and standalone exports | 2026-11-11, home page text. Has a changelog (v2.0.0); output unproven | not yet used | Unchecked |
| `unicorn.studio` | MAYBE: Not verified. Only the title "Craft Interactive Graphics that Ship" came back; pricing page too. Plans, export and watermark unknown. From memory, unverified: embeds via a script tag. | Not established (old row: not checked) | not read | Not established | could not read beyond the title, 2026-11-11 | not yet used | Unchecked |
| `shadergradient.co` | MAYBE: Not verified. Description: "Create beautiful moving gradients on Framer, Figma and React" (page date Feb 8, 2026). No setup, pricing or licence seen. Same project as `ruucm/shadergradient` in Parked | Not established | not read | Likely yes (React, Framer, Figma only per its description) | could not read beyond the description, 2026-11-11 | not yet used | Unchecked |
| Spline, `spline.design` | MAYBE: 3D design tool. Web embed or viewer (iframe or web component) per its export list, not tested. Hobby and up remove the watermark; code export, video and 2D embeds without watermark from Pro; self-hosted export Enterprise only | Free 0 (web exports watermarked, no AI), Hobby 15 a month (12 yearly), Pro 30 (25 yearly), Max 70 (60 yearly), Enterprise custom. The 12 and 15 are yearly and monthly billing of the same plan | Not read | Plain HTML yes via embed or viewer, not tested | 2026-11-11, pricing page text | not yet used | Unchecked |

## More tools

| Source | Good for | Cost | Licence | Needs React | Date checked | Used on | Status |
|---|---|---|---|---|---|---|---|
| `shortcuts.design` | MAYBE: Searchable keyboard-shortcut lists for about 60 apps (Figma, Framer, Illustrator, Photoshop, After Effects, Webflow, VS Code, Spline), by Michel van Heest; data on GitHub. A harmless utility, not an asset | Free (sponsor or coffee link only) | Not stated | n/a, a reference site | 2026-11-11, home page text | not yet used | Unchecked |

## Sites to study

Named as unusual or strong in design posts. Read 2026-11-11 as page text or metadata only; no rendered look.

| Source | Good for | Cost | Licence | Needs React | Date checked | Used on | Status |
|---|---|---|---|---|---|---|---|
| `twomuch.studio` | MAYBE: Portfolio of a London and Vancouver digital design studio (art direction, websites, interactive, 3D animation); clients Toyota, Nike, Adidas. Playful interactive layout reference. Strength of the motion not visible in text | n/a, a studio site | Not read. It is someone's work | n/a. Metadata shows a Kirby CMS site | 2026-11-11, home page text | not yet used | Unchecked |
| `haoqi.design` | MAYBE: Personal portfolio of Haoqi Wen, a design engineer (design tooling, AI exploration). Code projects "Inspire Mono" and "VectorSymbols" might be reusable but were not opened. Design-engineer craft reference | n/a | Not read | n/a. Favicon path suggests Next.js | 2026-11-11, home page text | not yet used | Unchecked |
| `basement.studio` | KEEP: Digital studio (brands, websites, 3D experiences, products), dark, Next.js. Clients SpaceX AI, Vercel, Daylight, KidSuper. Well-known 3D web studio. Its WebGL techniques are reproducible in three.js without React; nothing inspected | n/a | Not read | n/a for the site | 2026-11-11, home page text; rendered look not seen | not yet used | Unchecked |
| `shopify.com/editions/winter2026` | MAYBE: Shopify Editions "Winter '26" release microsite, "150+ product updates across AI, retail". Reference for a big-brand launch page; scroll-driven art direction not shown in the text summary. Not an asset source | n/a | Not read. Shopify marketing, nothing to reuse | n/a | 2026-11-11, page text | not yet used | Unchecked |
| `experience2026.funtech.inc` | MAYBE: Funtech (Japan) "FUNTECH SHOWREEL 2026", a 49.66 s, 174 BPM film as a 3D experience needing WebGPU or WebGL2, JA and EN. Main film "coming soon", so content is thin. | n/a | None stated on the page | n/a. Shows WebGPU in the wild | 2026-11-11, page text | not yet used | Unchecked |
| `unbelievablycrap.com` | MAYBE: Portfolio of Liubomyr Ulytskyi (Lviv), deliberately anti-design. Terminal-style glitchy text, coordinate readouts, keyword marquees, heavy scroll-driven motion. Awards listed (FWA, Awwwards, CSS Design Awards). | n/a | Not read | n/a | 2026-11-11, page text | not yet used | Unchecked |
| `howtotalktowhitekidsaboutracism.com` | MAYBE (low): "HTWKR", a parent guide by Hello Monday: seven short principles. Older campaign site on an unrelated subject (Facebook and Twitter share buttons), not 2026 work. The one idea: a book with turning pages (Canela, a paid typeface). | n/a | Not read | n/a | 2026-11-11, page text | not yet used | Unchecked |
| `lenis.dev` | KEEP: Lenis smooth scroll site by darkroom.engineering; keeps native scroll. Horizontal and vertical, any element, snapping, under 5kb, one-line setup, Framer plugin. May conflict with scroll-driven animation code, test on the real page. | Free, open source | MIT, read on the GitHub repo (the lenis.dev page names none) | No (`npm i lenis` or script tag; React is a separate optional `lenis/react`) | 2026-11-11, page text and repo README | one job (Lenis itself; the site was read as page text) | Checked |

## Other notes

- **Before a public link:** check privacy policy, terms, cookie policy and whether a banner is needed, refund policy, consent on forms, collecting only needed data, letting people delete their data, no analytics before consent, third-party embeds, accessibility, alt text, colour contrast, keyboard use, no fake reviews or claims you cannot prove, business details, and the law where customers are. From a reel. This is a list of topics, not legal advice, and it says nothing about any one country's law.
- **Live product list:** system design, front end, APIs, databases, auth, hosting, CI and version control, security, rate limiting, caching, error tracking, monitoring, testing, scaling. Compare a real product against it.
- **Accent colour:** one argument is for a single unexpected accent colour. No evidence given. Try and report.
- **ASD-STE100 (Simplified Technical English):** a controlled English for maintenance manuals. Suits skill files, agent briefs, image prompts and operator screens. Does not suit brand voice or Arabic. From memory, the standard was not opened (still not opened 2026-11-11).

These four are notes, not links. Nothing to check.

## More sources (not opened)

Most were names without addresses, looked up by web search only. No page, README or licence was opened, and nothing was installed. Every row is Unchecked. Facts below come from search snippets and third-party skill directories, which disagree on counts.

Already in this file, so no new row: `gsap.com` (GSAP), `basement.studio`, `unicorn.studio`, `ruucm/shadergradient` (Parked, needs React), React Bits, GSAP, three.js, Rive runtime, `airbnb/lottie-web`, Skiper UI.

Agent skills. Installing one changes how agents work here, so each needs the owner's yes and a read of its files first.

| Source | Good for | Cost | Licence | Needs React | Date checked | Used on | Status |
|---|---|---|---|---|---|---|---|
| `szilu/ux-designer-skill` | MAYBE: UX skill: interface critique, accessibility (WCAG, EAA), microcopy, forms, navigation, onboarding, right-to-left, design systems, front-end review. Install counts quoted 639 to 839 | Free (directories) | not read | n/a, a skill | 2026-11-13, search snippets | not yet used | Unchecked |
| Anthropic canvas-design skill | MAYBE: Guess: Anthropic's own skill for posters and static visual art as PNG or PDF, from memory. Not installed here | Guess: free | not read | n/a | not checked | not yet used | Unchecked |
| `Jakubantalik/transitions.dev` | KEEP candidate: copy-paste CSS transitions, one card per interaction pattern, also an agent skill (`npx skills add Jakubantalik/transitions.dev`). By a product designer (ex Frame.io, Intercom). Transition count quoted as 9 to 32 | Free (directories) | Guess: open source, not read | No, CSS | 2026-11-13, search snippets | not yet used | Unchecked |
| `AThevon/genjutsu` | MAYBE: skill with two parts: `cast` for motion and interaction, `paint` for a design pipeline (brainstorm, design system, build, audit). Overlaps this skill's own method; study it, do not run both | Free (directories) | not read | n/a | 2026-11-13, search snippets | not yet used | Unchecked |
| Emil Kowalski's animate skill | Guess: a skill on easing, springs and interruptible moves. Not opened | Free | not read | n/a | not checked | not yet used | Unchecked |
| `freshtechbro/claudedesignskills` | MAYBE: skill pack for 3D and WebGL, GSAP ScrollTrigger, Framer Motion, Anime.js, plus a "modern web design" skill that sums the rest. Skill count quoted 22 to 50 | Free | MIT per one directory | Mixed; some parts are React | 2026-11-13, search snippets | not yet used | Unchecked |
| `talknerdytome-labs/wiggle-claude-skill` ("wiggle") | MAYBE: turns a logo (PNG, SVG, JPG) into a Lottie, GIF or MP4 with fade, bounce, pulse, rotate, wiggle. A second skill with the same name exists | Free | not read | No | 2026-11-13, search snippets | not yet used | Unchecked |
| `diffusionstudio/lottie` ("text to lottie") | MAYBE: skill that writes Lottie animation files from a text prompt and checks them in a local player. Released June 2026. Stars quoted 3,000 to 5,000 | Free | MIT per one directory | No | 2026-11-13, search snippets | not yet used | Unchecked |
| Claude Remotion skill | MAYBE: Guess: Remotion's own agent skill for making videos in code (React). For short films and social video, not websites | Guess: Remotion needs a paid licence for companies above a size, from memory | not read | Yes, Remotion is React | not checked | not yet used | Unchecked |
| GSAP skill, three.js skills, Rive skills | MAYBE: Guess: agent skills teaching each library. The libraries are already listed above. Which publisher was meant is unknown | not read | not read | GSAP and three.js no; Rive no | not checked | not yet used | Unchecked |
| "design dna", "motion design skill", "animate skill" (unnamed authors) | Guess: skill names without an author. Find the link before searching | not read | not read | Not known | not checked | not yet used | Unchecked |

Libraries, tools and sites.

| Source | Good for | Cost | Licence | Needs React | Date checked | Used on | Status |
|---|---|---|---|---|---|---|---|
| "liquidglass.js" | MAYBE: glass that bends what is behind it. No package has exactly this name. Closest: `@ybouane/liquidglass` (WebGL, MIT per listing, npm or CDN). Others: an SVG-filter `liquid-glass.js`, `dashersw/liquid-glass-js`. | Free | MIT per listing for ybouane; others not read | No | 2026-11-13, search snippets | not yet used | Unchecked |
| `react-three-fiber` (`pmndrs/react-three-fiber`) | MAYBE: three.js written as React parts. On a plain HTML site, plain three.js is the simpler route | Free | MIT, from memory | Yes | not checked | not yet used | Unchecked |
| `shadergradient.co` | See `ruucm/shadergradient` in Parked: needs React. Its gradient editor may still help to pick colours | Free | see Parked | Yes | not checked | not yet used | Unchecked |
| "componentry.dev" | Not found at that address. Same-name projects: `componentry.fun` (shadcn registry, 9 to 67 parts), `harshjdhv/componentry` (Tailwind and Framer Motion). Check which | not read | not read | Yes, both | 2026-11-13, search snippets | not yet used | Unchecked |
| "complimentary.dev" | Not searched. Guess: a component or inspiration site. Address may be misspelt | not read | not read | Not known | not checked | not yet used | Unchecked |
| `aetherai.art` | Not found. Search returned no page at this address. Nearest match, AETHERAI Studios, is an AI-video studio and may be unrelated | not read | not read | Not known | 2026-11-13, nothing found | not yet used | Unchecked |

Reference archives (print, covers, flyers).

| Source | Good for | Cost | Licence | Needs React | Date checked | Used on | Status |
|---|---|---|---|---|---|---|---|
| Japanese flyer archive ("flyer archive japan") | MAYBE: Guess: an archive of Japanese event and shop flyers. Bold type, dense layouts. Address unknown | not read | not read | n/a | not checked | not yet used | Unchecked |
| "japan archive pdf" | Guess: a PDF of Japanese graphic design. Find the file or link | not read | not read | n/a | not checked | not yet used | Unchecked |
| `curated.co` | Guess: this address is an email-newsletter platform from memory, not an archive. | not read | not read | n/a | not checked | not yet used | Unchecked |
| Book Cover Archive ("bookcoverarchive") | MAYBE: Guess: archive of book cover designs, searchable by designer. Type and layout references | Guess: free | not read | n/a | not checked | not yet used | Unchecked |

Named looks to search by: particles, liquid morph, holographic, neon glow, wireframe 3D, glassmorphism, kinetic type, isometric, clay 3D, ASCII art, gradient mesh, comic book, split-flap, retro VHS, halftone, Bauhaus, pixel art, blueprint, art deco, neo brutalism. Use them as search words for references and as named options when offering directions. A look is never chosen before the niche is pinned down. Brand fit decides which look suits.

## Website galleries (not opened)

All are website-design galleries (pages, not app screens), going by screenshots in a social post only. Every row is Unchecked.

| Source | Good for | Status |
|---|---|---|
| `lapa.ninja` | Guess: landing-page gallery, 7,300+ pages per its own header | Unchecked |
| `bestwebsite.gallery` | Guess: curated website gallery with scores and tags | Unchecked |
| `designmadeingermany.de` | Guess: German design bookmarks, websites and agencies | Unchecked |
| `onepagelove.com` | Guess: one-page websites and sections, 9,176 sites per its own header | Unchecked |
| `fontsinuse.com` | Already listed above under References and inspiration | Listed |
| `httpster.net` | Guess: website inspiration, 3,116 sites per its own header, filter by style and type | Unchecked |
| `minimal.gallery` | Guess: minimal websites, tags incl. SaaS, tools, e-commerce | Unchecked |
| `darkmodedesign.com` | Guess: dark-mode website gallery | Unchecked |
| `land-book.com` | Guess: website gallery with Sections, Mobile and Motion views | Unchecked |

## Audit, 2026-11-15 (24 items; first screens captured)

Read with WebFetch and WebSearch; first screens captured and looked at. `endlesstools.to` does not resolve, `.io` is right; brik is `brik.space` (a plain-JS `dfralan/brik` also exists, MIT, unrelated). Rows already in this file (Animmaster Lib, 21st.dev, Originkit, Skiper UI, Cult UI, shadergradient) are updated by the notes under the table, not repeated.

| Source | Good for | Cost | Licence | Needs React | Date checked | Used on | Status |
|---|---|---|---|---|---|---|---|
| Wikimedia Commons, `commons.wikimedia.org` | MAYBE: real exact photos, maps, diagrams. Every file has its own licence | Free | "Each media file has its licensing specified on its file description page." ShareAlike on modifications; photos of people may need subject consent | No | 2026-11-15, reuse page | not yet used | Checked, per file |
| Texture Labs, `texturelabs.org` | MAYBE, hold: about 2,000 free grain, paper, concrete textures; some paid bulk | Free, some paid | Terms and licence pages 404 or broken (licence link points to localhost). Not read. Use ambientCG (CC0) meanwhile | No | 2026-11-15, home page | not yet used | Licence unread |
| `textures.com` | SKIP: different site from Texture Labs; credit-based 3D surfaces | Credits | Not read | No | 2026-11-15 | not yet used | Checked |
| Library of Congress Free to Use and Reuse, `loc.gov/free-to-use` | MAYBE: 100+ sets of historical photos, posters, maps, film. Heritage look | Free | "rights-free" on the sets; Legal page: "determine for yourself whether or not an item is protected by copyright or in the public domain"; publicity rights stay with the user | No | 2026-11-15 | not yet used | Checked, per item |
| ASCII Magic, `ascii-magic.com` | MAYBE: browser tool turning photo or video into ASCII, pixel, halftone, dither, 100+ styles; v2 and MCP. Export an ASCII loop to use as `<video>`. Capture looked at: clean | "Free forever" editor claimed; pricing page not read | Licences page not readable. Not read | No (exports media) | 2026-11-15, capture | not yet used | Licence unread |
| ThreeUI, `threeui.com` (Meng To), 7.3K stars | MAYBE: 845 Three.js components, templates, landing pages, WebGL backgrounds; entries tagged "full html" or "threejs" are standalone. Best hero visuals on the list (capture looked at) | Pro 299 lifetime or 199 a year; some entries tagged FREE | Pricing page: Pro "includes commercial use"; terms not shown. Free entries: not stated | Mixed: React package plus full-html entries | 2026-11-15, home and pricing | not yet used | Licence unread |
| Kokonut UI, `kokonutui.com` | MAYBE, study only: 116 free React parts incl 10 backgrounds; Pro 150+ | Free; Pro 119 lifetime | "Free and open source under the MIT License" | Yes | 2026-11-15 | not yet used | Checked |
| SmoothUI, `smoothui.dev` | MAYBE, study only: 228 animated React parts (Motion and GSAP) | Free | MIT (GitHub API `educlopez/smoothui`; 1,056 stars, pushed 2026-11-10) | Yes (React 19) | 2026-11-15 | not yet used | Checked |
| `animate.design` | SKIP: the page shows only the title "Animate.Design" (capture looked at). Animate UI (`imskyleen/animate-ui`) is a React kit of the same class | n/a | n/a | n/a | 2026-11-15, capture | not yet used | Checked |
| Animata, `animata.design` | MAYBE, study only: 157+ React parts, Hero, Text, Background categories | Free | "MIT Licensed, free forever." | Yes | 2026-11-15 | not yet used | Checked |
| Eldora UI, `eldoraui.site` | SKIP: 150+ React parts, Tailwind and Motion | Free | Page says "free and open-source", no licence named; repo not found | Yes | 2026-11-15 | not yet used | Licence unread |
| Hover.dev, `hover.dev` | MAYBE, study only: animated React/Tailwind parts and templates, 30 categories incl Heros; neo-brutalist look (capture looked at) | Free basics; Pro 49 one time | "Components subject to copyright and may not be redistributed without the written consent of Hover.dev" | Yes | 2026-11-15 | not yet used | Licence page unread |
| Brik, `brik.space` | MAYBE: AI platform turning a prompt into an interactive motion widget with sliders; image and video export | Credit freemium | Not stated | No | 2026-11-15 | not yet used | Confirm the address |
| Dareful, `dareful.com` | MAYBE: free 4K and HD stock VIDEO only (no images); aerial, city, sky, water loops for a hero | Free | "Creative Commons Attribution 4.0 International License"; "all types of personal, commercial or educational projects forever"; credit "Video courtesy of Dareful" | No | 2026-11-15, home, about | not yet used | Credit required |
| Endless Tools, `endlesstools.io` | MAYBE: browser tool for type, 3D, materials, effects, motion; exports image up to 8K, video, GLB, web embeds | Free 3-day trial; Pro 20 a month or 249.99 a year | Pro lists "commercial use with no watermarks"; Terms not read | No | 2026-11-15, home | not yet used | Licence unread |
| MotionSites, `motionsites.ai` | SKIP: a shop of AI website prompts (hero, 3D, SaaS), backgrounds, MCP. Thumbnails did not load in the capture | Pricing not read | "You may copy prompt text and source code into your own projects ... publish or sell the websites"; "Don't resell, redistribute, or share the prompt text or source code itself" | No | 2026-11-15, home, terms | not yet used | Checked |
| Morflax Studio, `studio.morflax.com` | MAYBE: browser 3D and motion studio: abstract generator, vector to 3D, device mockups, effects v2, video export; polished (capture looked at) | Pro or Lifetime, price not shown | Terms and License pages exist; not read | No | 2026-11-15, capture | not yet used | Licence unread |
| Ladybug, `app.theladybug.app` | MAYBE: browser image and video effects studio with timeline, 2D and 3D, export; opens without login | Free plus Pro, price not shown | Not read | No | 2026-11-15, capture | not yet used | Licence unread |

Updates to older rows: `animmasterlib.dev` now priced (Junior 3, PRO 4.99 regular 10, Premium 8 regular 20; delivered as a Google Drive zip; "one-time purchase with access to materials for a lifetime"; reuse terms not stated). `originkit.dev` now has pricing (Free 0 with 3 copies a day; Pro 79 a year; Ultimate 99 a year; "Discover 800 Components"; sells-templates FAQ answer unread). `21st.dev` terms read: content is for use "solely through the official 21st.dev platform", licence per author. `shadergradient.co` home page read: "Available on Figma, Framer, and as React component"; README MIT; still no plain-JS option (Paper Shaders covers it).

### ASCII animation

| Source | Good for | Cost | Licence | Needs React | Date checked | Used on | Status |
|---|---|---|---|---|---|---|---|
| asciiground 1.5.0, `Eoic/asciiground` | KEEP: animated ASCII canvas backgrounds (Perlin noise, rain, static noise, mouse interaction, 2D or WebGL). UMD script | Free | MIT (LICENSE read) | No | 2026-11-15, README, package | demo only | Demoed |
| tte.js 0.1.0, `flaviocopes/tte-js` | KEEP: 37 terminal text effects (decrypt, matrix, laseretch, beams, burn) on canvas over a real `<pre>`; ES modules, no build; text stays readable by screen readers. v0.1.0, no support, issues off | Free | MIT, upstream credits kept in THIRD_PARTY_NOTICES.md | No | 2026-11-15, README | demo only | Demoed |
| textmode.js 0.18.2, `humanbydefinition/textmode.js` | MAYBE: full WebGL2 ASCII creative-coding engine; glyph ramps, GLSL, image and video input; 190 KB UMD; 177 stars | Free | MIT for the published distribution (source private) | No | 2026-11-15, README, package | not yet used | Not copied |
| three.js `AsciiEffect` (examples/jsm/effects) | Renders a three.js scene as ASCII. From memory MIT; not re-read | Free | Unverified | No | not read | not yet used | Unverified |
| p5.asciify | SKIP: repository archived 2026-08 | Free | MIT | No | 2026-11-15 | not yet used | Checked |

### Licence traps (this audit)

- Dareful is CC BY 4.0: the credit is required for client work although the site words it as "appreciation". Video only.
- Skiper UI (personal use), Hover.dev (no redistribution), MotionSites (prompts may not be shared on) restrict reuse.
- Texture Labs and ASCII Magic: licence pages unreadable; do not assume free for client work.
- Wikimedia ShareAlike and people photos; Library of Congress "rights-free" sets still carry publicity rights.
- ThreeUI, Originkit, Morflax, Endless Tools, Ladybug: commercial use sits behind paid plans or unread terms.
- shadergradient is MIT but React only. `textures.com` is not Texture Labs.
- Name collisions: brik (AI platform vs JS library), animate.design (empty) vs Animate UI, ThreeUI (several packages).

## More sources, unchecked

| Source | Good for | Cost | Licence | Needs React | Date checked | Used on | Status |
|---|---|---|---|---|---|---|---|
| `bencho.dev` | MAYBE: about 190 interactive "Blocks" (Image trail, Flap board, Magnifying dock, Card stack, Ink bloom, Page peel, Genie effect, Falling text and more), plus Sounds and an MCP server for agents | Free selection. Pro 99 euros a year. "Forever" one-off, price not read | Image trail page: "Use it anywhere, just don't resell it." Licence page did not render, not read. Client-work terms unknown | Yes, pasted React components. Port for plain HTML sites | 2026-12-05, home, pricing, licence stub, docs and image-trail page text (web reader) | not yet used | Unchecked |
| Pinterest | Undervalued for reference boards; use it beside the award galleries | Free | n/a, reference only | n/a | not checked | not yet used | Unchecked |
| `curated.design` | Guess: a curated gallery of web design. Not opened | not read | not read | n/a | not checked | not yet used | Unchecked |
| `saaspo` | Named again 2026-12-05 | not read | not read | n/a | not checked | not yet used | Unchecked |
| `unsection` | Guess: web sections to study, by name. Not opened, exact address not confirmed | not read | not read | n/a | not checked | not yet used | Unchecked |
| `details.so` | Guess: interface details to study. Not opened | not read | not read | n/a | not checked | not yet used | Unchecked |
| `scrollshaders.com` | Guess: shader effects driven by scroll. Not opened | not read | not read | not read | not checked | not yet used | Unchecked |
| `cta.gallery` | Guess: a gallery of call-to-action sections and buttons. Not opened | not read | not read | n/a | not checked | not yet used | Unchecked |
| `styles.refero.design` | Guess: the styles part of Refero (`refero.design`, row above: page rendered empty on 2026-11-11). Not opened | not read | not read | n/a | not checked | not yet used | Unchecked |
| `scrolltide.co` | Guess: scroll-driven effects or references. Not opened | not read | not read | not read | not checked | not yet used | Unchecked |
| `footer.design` | Already listed above (MAYBE, footer gallery, read 2026-11-11). Named again 2026-12-05 | not read | not read | n/a | not checked | not yet used | Unchecked |
| `vantaui.com` | Guess: a UI or effects library. Not opened. Probably not the same as `tengbao/vanta` (DROP below); check | not read | not read | not read | not checked | not yet used | Unchecked |

## Not read yet

Re-read 2026-11-11. Three still lack facts.

| Source | Good for | Cost | Licence | Needs React | Date checked | Used on | Status |
|---|---|---|---|---|---|---|---|
| `toolfolio.com` (was `toolfolio.io`, redirects) | MAYBE: Tool-discovery directory ("All the tools & resources you need, in one place"): design, AI tools, coding, marketing, security, MCP servers and skills, articles, galleries. Paid listing placements, so ranking may be paid. Finding tools, not an asset source | Free to browse as far as seen. Listed tools have their own prices | Terms and Privacy linked, not read | n/a, a directory | 2026-11-11, home page text, truncated | not yet used | Unchecked |
| `adfolio.design` | MAYBE: Guess: ad references (unknown) | not read | not read | Not known | could not read: 429 Too Many Requests, again on 2026-11-11 (not shown dead) | not yet used | Unchecked |
| `boringwebsites.info` | MAYBE: Guess: a gallery of plain or ugly sites, maybe a counter-reference to over-polished pages. Title is "Directory of Boring Websites"; no entries came through | not read | not read | Not known | could not read properly: loads, but content did not come through (probably script-rendered) | not yet used | Unchecked |
| `uifonts.app` | MAYBE: Font previewer and tester by Kaiku Labs (sections Font Previewer, Resources, Showcase). Font count, Arabic support, pricing and licence still unknown. | not read | not read; the fonts' own licences matter | n/a, a browser tool | 2026-11-11, page text, missing the facts the list wanted | not yet used | Unchecked |

A fifth site hidden in the images of one post was not read.

## Parked

Two kinds of entry are here. Entries not used after three jobs, and DROP verdicts from the 2026-11-11 audit, moved with one line why. Rows keep their Used on and Status.

| Source | Good for | Cost | Licence | Needs React | Date checked | Used on | Status |
|---|---|---|---|---|---|---|---|
| `modyfi.com` | DROP: dead (2026-11-11, 404 on the home page; status unknown, may have moved). Old guess: browser image editor. Revive only if a live URL is found | not read | not read | Not known | could not read: 404, 2026-11-11 | not yet used | Unchecked |
| `magicanimator.com` | DROP: dead (2026-11-11, 404 again; spelling may be wrong). Revive only if the right name is found | not read | not read | Not known | could not read: 404, 2026-11-10 and 2026-11-11 | not yet used | Unchecked |
| `graphicburger.com` | DROP: stale since 2018 (latest posts April to May 2018). Free design-resource blog: mockups, UI kits, Magicons 2,867 flat icons, text effects, paper marbling textures. Maybe the marbling textures only | Free. A Creative Market shop is linked | terms not read | Partly. PSD sources need Photoshop | 2026-11-11, home page text | not yet used | Unchecked |
| `headers.club` | DROP for now (re-check later): the page shows only the tagline "The hottest headers on the internet" and "New version incoming". No items | Not shown | None shown (copyright 2026) | n/a | 2026-11-11, home page text, thin page | not yet used | Unchecked |
| `billiondollarpitchdecks.com` | DROP: not about site design. Reads as an index of 1,449 startups (AI, SaaS, fintech) with some archived pitch decks, not site design. How many decks it holds was not verified. MAYBE only if a deck is needed | Free, no account to browse | None shown | n/a | 2026-11-11, home page text | not yet used | Unchecked |
| `theinternetdesigns.com` | DROP: thin and half-built. UI inspiration from X and Pinterest posts, about 15 unique posts (the feed repeats), sections marked "Soon". Adds nothing beyond other galleries | Not mentioned | None shown | n/a | 2026-11-11, home page text | not yet used | Unchecked |
| `michalsnik/aos` | DROP: stale and redundant. Animate-on-scroll via `data-aos`. Root README is the pre-release `aos@next`; last push 2024-03-26, 345 open issues. The generic fade-up look; GSAP ScrollTrigger or CSS scroll timeline does it better | Free | MIT (README) | No (CDN) | 2026-11-11, README. GitHub API 2026-11-10: 28,047 stars | not yet used | Unchecked |
| `mattboldt/typed.js` | DROP: licence cost for a trivial effect. Typing effect (unpkg UMD v3.0.0). Conflict, recheck: old row "Non-standard per GitHub"; README says GPL-3.0 for personal and open-source use, with paid Limited and Unlimited Commercial licences (prices not shown). Not free for client work. 20 lines of CSS or JS do it | GPL-3.0, or paid commercial | GPL-3.0 plus paid commercial (README) | No | 2026-11-11, README. GitHub API 2026-11-10: 16,273 stars, last push 2026-01-25 | not yet used | Unchecked |
| `ruucm/shadergradient` | DROP: needs React. Animated 3D gradient as a React component (`@shadergradient/react` needs React 18 or 19, `@react-three/fiber`, `three`); also Framer, Figma, Vue 3 packages. No plain-JS option documented. `paper-design/shaders` covers the same look without React | Free | Conflict, recheck: old row "None per GitHub"; README says MIT | Yes | 2026-11-11, README. GitHub API 2026-11-10: 3,120 stars, last push 2026-09-23 | not yet used | Unchecked |
| `tengbao/vanta` | DROP: dated look. Animated 3D backgrounds on three.js or p5.js (birds, waves, fog, clouds), script-tag examples. Last push 2024-03-03, ships an old three.js, looks like a 2018 demo reel | Free | MIT | No (script tags) | 2026-11-11, README. GitHub API 2026-11-10: 7,356 stars | not yet used | Unchecked |
| shadcn/ui, `shadcn-ui/ui`, 127,793 stars | DROP: plain app UI, the base the other registries build on. Useful only as context, or for accessibility patterns (dialog, menu) to port. 2,633 commits | Free | MIT | Yes | 2026-11-11, repo text | not yet used | Unchecked |
| DaisyUI, `saadeghi/daisyui`, 42,793 stars | DROP (or MAYBE for admin screens, forms and tables): Tailwind plugin of class-name parts, pure CSS, 68 parts, 35 themes, v5.7.50. Generic app-UI look | Free | MIT per the old row (GitHub); not named on the home page now. Right-to-left support not mentioned | Conflict, recheck: old row "No, pure CSS". No React and no JS, but it needs Tailwind in the pipeline; docs show npm only | 2026-11-11, home page text | not yet used | Unchecked |
| Framer, `framer.com` | DROP as an asset source: a website builder that hosts the site itself, not an asset. Plans Free 0 (Framer subdomain only), Basic 10 a month, Pro 30, Enterprise custom, extra editors 20 | See the good-for column | Not read | No. Not plain HTML | 2026-11-11, pricing page text | not yet used | Unchecked |
