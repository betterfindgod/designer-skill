# Checks: the tools and what they cover

Commands and every option: `tools/README.md`. All checks report; none passes a design. A check not run is "not done", never "passed".

## One run before the owner sees anything
```
node tools/look.mjs <page> --out <job>/checks/<round> --sizes 390x844,1440x900 --views normal,outline --guides "x=...;y=..." --lint
```
- Look at every picture at real size yourself. A full-page capture can miss lazy images and freezes scroll motion part-way: confirm an oddity in a live tab before calling it a fault.
- `--guides` draws the lines things must sit on; without them the run prints `OUTLINE NOT CHECKED`. `--measure "name=#sel"` gives the distance from each element's ink to the nearest guide.
- `--query "?lang=ar"` for the Arabic page; check the longest language first after any size change.
- `--state "name=<js>"` for hover, open, focus and the returning user (a filled cart, a chosen language). Check the saved state, not only a fresh visit.
- Widths in between: add `--sizes 360x800,520x900,768x1024,1024x768,1920x1080` at hand-over (a starting set, provisional). Faults such as native scrollbars often appear only at widths in between.
- `--protect client-facts/<client>-protected.json` where the client has protected measurements.

## What lint checks (`--lint`)
Bars over content, clipped text, one-word wraps, tap targets under 48 px, near-touching boxes, headline occlusion, contrast (axe-core and text on photos), focus, mixed digits and flipped ranges, right-to-left physical CSS. And the owner's bans:
- `text-arrow`: arrow glyphs (or `->`, `=>`) in buttons and links, including ::before and ::after.
- `mono-caps`: small, wide-spaced monospaced capitals (14 px or less, tracking 0.05 em or more; provisional numbers).
- `hover-unguarded`: a :hover rule outside a media rule naming both `hover: hover` and `pointer: fine`.
- `set-unequal`: siblings of one set (same tag and classes, filled or holding media) differing by more than 2 px in width or height (provisional).
Lint cannot see orbiting graphics, dotted graphs, dead code or invented facts: the judge and the lead look for those.

## Other tools
- `tools/arabic-marks.mjs`: marks and dots on every visible Arabic line. Then zoom in and read every Arabic line and every logo by eye.
- `tools/diff.mjs`: this round against the last, for the before-and-after board.
- `tools/capture.mjs --frames 0,500,1000`: stills of the page at set times; `tools/look.mjs --state "name=<js>"` for a set moment (scrolled, opened, mid-move). Frame sheets show landing twice, ghost copies, see-through sheets; they do not show smoothness, frame rate or touch feel.
- `reviewers/walker.md`: for a flow a person moves through, a fresh agent uses the real page as two or three real customers and reports where each gets stuck.

## The record
- After looking: run `designer-judge` on the pictures, save its report, then `node tools/look.mjs review --out <dir> --judge <report>`.
- A file that could not be checked: `node tools/look.mjs unverified --files <a,b> --reason "<why>"`.
- Hand over no changed visual file without a capture that has a judge record (the ledger lines `look.mjs` writes make this checkable).
- Report what only a real device can show (at most five items, with steps), and what was not checked.
