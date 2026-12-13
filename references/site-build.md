# Building a working site

Read before building a multi-screen site or ordering flow.

## Facts
- Prices, zones, hours and wait times come from the newest real source, never memory or a local copy. Read the client's newest commit without touching the client's repo.
- One running sheet of client facts and decisions; unconfirmed facts marked.

## The build
- Build one customer journey end to end on real data, tested by real clicks, before polish: every screen, and every hard state (closed, sold out, failed order, outside the delivery area, empty cart, returning customer with a full cart).
- Phone and desktop are two designed layouts.
- Every :hover sits inside `@media (hover: hover) and (pointer: fine)`; taps get a short press animation (transform only, off under reduced motion). Lint: `hover-unguarded`.
- No dead code, no fallbacks. A replaced version is deleted in the same change.
- A grid that holds text gets `minmax(0, 1fr)` columns, or a long Arabic line widens it and cuts its neighbours.
- One filled main action per screen, counting what sits behind a dialog.
- Demo switchers sit small, below the content, labelled "Demo"; no design notes on screen.
- Scroll-linked motion on iPhone: start from settings that worked (Lenis with `syncTouch: true` and an off switch); size pinned sections from their own `offsetHeight`, not the window.
- An optimistic update is never used for an order or payment: show "sent" only once it was received.
- Allowed sales help: a clear main action, real photos, the price early, fewer steps, a visible delivery time. Not allowed: fake scarcity, fake reviews, hidden fees, pre-ticked extras.

## Several agents
- Split the code first, one script and style file per part; the lead keeps shared files. A one-page contract names each seam with its measurement.
- Commit and tag a save point before integrating, one commit per feature. Publish from the committed state (`git archive HEAD`), never from a working folder agents are editing.

## Showing it
- Show the owner on a real phone. A local server is private but reachable only on the same network while the computer runs; a device in the server log confirms it reached the site.
- Publishing anywhere public needs the owner's yes, saying what the link exposes.
- A site is not ready until a public-site check has run: real 404s, titles and descriptions, sitemap, security headers, a privacy page.
