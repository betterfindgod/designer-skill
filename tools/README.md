# Tools

The tools need Node 18 or newer and Google Chrome or Chromium. They look for the browser in the usual install places (Windows: Program Files, Program Files (x86) and your local app data; macOS: `/Applications/Google Chrome.app`; Linux: `google-chrome`, `google-chrome-stable`, `chromium` or `chromium-browser` on your PATH or in `/usr/bin`). Set `CHROME_PATH` to the browser executable if it is elsewhere. Run them from this skill's folder, or give the full path to the script. Tests: `node tests/tools-check.mjs`.

## look.mjs: check your own work

Renders a page at several sizes, states and views, and reports what is on screen.

```
node tools/look.mjs <file-or-url> --out <dir>
```

Defaults: sizes `390x844,820x1100,1440x900`, scale 1, views `normal,outline,grey,blur`.

| Option | Example | What it does |
|---|---|---|
| `--sizes` | `--sizes 390x844,1440x900` | Viewport sizes |
| `--scale` | `--scale 2` | Device pixel ratio |
| `--views` | `--views normal,outline,grey` | Any of `normal`, `outline`, `grey`, `blur` |
| `--query` | `--query "?lang=ar"` | Adds a query string, such as the Arabic version |
| `--state` | `--state "open=document.querySelector('#b').click()"` | A named state set up by JavaScript. Repeat for more |
| `--element` | `--element ".ticket"` | Captures one element. Guides and measures are then relative to its top-left corner |
| `--wait` | `--wait 1500` | Extra wait in ms after load |
| `--guides` | `--guides "x=23,111;y=25"` | Lines drawn in the outline view only: x in red, y in blue |
| `--measure` | `--measure "title=#a,btn=#b"` | Finds each element's real ink edges and the distance to the nearest guide |
| `--sweep` | `--sweep off` | Skips the scroll through the page before capture. The sweep is on by default |
| `--lint` | `--lint` | Lists layout faults per size and state (see below). A switch: it takes no value. Report only, never fails the run |
| `--protect` | `--protect client-facts/acme-protected.json` | Measures protected elements (such as a hero product photo) and reports drift from the sizes in the file. Report only. A file that cannot be read stops the run before anything is written |

A full check of an Arabic page:

```
node tools/look.mjs page.html --out checks/round1 --sizes 390x844 --scale 2 --views normal,outline,grey,blur --query "?lang=ar" --guides "x=23,111;y=25" --measure "title=#a,btn=#b" --state "open=document.querySelector('#b').click()"
```

Output: `<size>-<view>.png`, `<size>-<state>-<view>.png`, `<size>[-<state>]-thumb-300.png`, `report.md` and `report.json`. The report gives language and direction, fonts loaded and not loaded, sideways overflow, page weight, console and page errors, and measurements. When the outline view is drawn without `--guides`, the run prints `OUTLINE NOT CHECKED: no --guides lines drawn`: the outline alone proves no alignment. The outline view hides images, so for a still or sketch sheet use `--views lines`: the normal picture with the guide lines over it. An outline of a still prints `OUTLINE BLANK`, and a guide outside the captured area is a warning.

**Page weight** is the bytes of every finished request, by type (image, script, font and so on), once before scrolling and once after the scroll sweep. The browser cache is off, so each size and state is weighed as a first visit. For local files it is the file size; online it is what came over the network, headers included. Pictures written into the page itself (`data:` addresses) are counted once, inside the page. It has no limit: the limit is the owner's per job. Not counted: requests still running at capture, anything loaded inside an iframe from another site (YouTube, Vimeo and map embeds), and work done by service workers. The browser asks for the site icon once per run, so the first size can be a few hundred bytes heavier.

**The thumbnail** is the screen as the state left it, scaled to 300 px wide (a post in an Instagram grid), for a quick read of the first screen at post size.

Before capturing, `look.mjs` scrolls through the page so images that load on scroll are there, then returns to where the state left it. Use `--sweep off` if scrolling would change what you want to see. A page error does not stop the other sizes: every size is captured, then the run ends as FAILED and exits 1.

Open the images and look at them. The report does not judge the design.

### --lint: faults a script can count

`--lint` checks each size and state where the state left the page (scroll position included), after the images are taken. Each finding goes into `report.json` (`sets[].lint`: `total`, `counts`, `findings`) and `report.md` (a `lint:` line with counts, then one line per finding, at most 25 per check). A finding names the check, the element (a short selector and its text) and the numbers, with its box in page px. It is a fact to look at, not a verdict: open the image before acting. A broken lint is a warning, never a failed run.

| Check | What it reports | Built for |
|---|---|---|
| `sticky-cover` | Text or a control under a fixed or sticky bar at the current scroll: the share of its text lines (or box) where the bar is on top, by hit-testing (`elementsFromPoint`). Layers over half the screen both ways (sheets, backdrops) are not bars | A sticky send bar over a form field |
| `clipped` | Text partly cut by an overflow box, a scroll box edge or the screen edge: what still shows and the share hidden. Marked `(aria-hidden)` when decorative | Tab labels cut at the screen edge; prices cut by a sheet's scroll edge |
| `lone-word` | A filled or bordered button or link whose label wraps leaving one word alone on a line, with the lines | A button label leaving one word on its own line |
| `lone-word-plain` | The same, on a control with no background or border (an item title as a button). Often meant; look before acting | |
| `tap-24` | A tap target under 24 px on its short side (WCAG 2.2, 2.5.8). Says when its nearest other target's centre is 24 px or more away (WCAG's spacing exception may apply) | |
| `tap-48` | 24 to 48 px: under the site's own 48 px. **48 is provisional**, not a WCAG rule. A checkbox or radio counts with its labels. Links inside a sentence are skipped | |
| `digits-page` | Arabic-Indic and Western digits both on the page, with counts and examples | Arabic-Indic and Western digits mixed on one page |
| `digits-line` | Both systems in one block of text | |
| `range-flipped` | In right-to-left text, a range like `٢٠–٣٥` whose first number is drawn to the right of the second, so it reads `٣٥–٢٠` left to right. Isolating it (`<span dir=ltr>`) stops it. Which order is right is the client's decision | A time range drawn backwards in Arabic |
| `near` | Text under 4 px (provisional) from a picture or a control beside, above or below it, with the gap. Not between parts of one control. `data-overlap-ok` leaves an element out | Text almost touching a picture or control |
| `occluded` | Large text (28 px and up) in the viewport: the share of its ink covered by pictures (img, svg, video, canvas, background-image) above it. Ink is found by hiding the text with the pictures hidden; covered ink is ink that changes when the pictures come back. Listed from 2 % | Large headline words covered by a picture |
| `contrast-image` | Text over a picture, in the viewport: contrast between its colour and the pixels behind each ink pixel (text hidden), as a median and the worst tenth. Listed when the median is under WCAG AA (4.5:1, or 3:1 for 24 px or 18.66 px bold) | Pale text over a photo, which axe skips |
| `axe-contrast`, `axe-target-size` | axe-core 4.14.0 rules `color-contrast` and `target-size` (WCAG 2.2, 24 px), with its numbers. axe is vendored unmodified in `vendor/axe.min.js`, licence MPL-2.0 in `vendor/axe-LICENSE.txt` | |
| `axe-contrast-unsure` | How many elements axe could not decide, and why (`bgImage`, `bgOverlap`, `nonBmp`...). `contrast-image` covers the picture cases | |
| `focus-none` | A control in the viewport whose look does not change at all when it takes keyboard focus (outline, shadow, border, colours, transform, the control's ::before/::after and its parent) | |
| `rtl-physical` | On right-to-left pages: a CSS rule that sets one physical side only (margin, padding, border width, left/right on a positioned box, `text-align`, `float`, `clear` left or right), with the rule and how many visible elements it styles. Skipped: rules that name `dir`, `rtl`, `ltr` or `lang`, centring from `50%`, and full-width boxes | One-sided spacing that does not mirror in Arabic |
| `rtl-arrow` | On right-to-left pages: an arrow glyph drawn pointing right (after any mirroring transform), and arrow or chevron icons that are not mirrored. Back and previous links are skipped | |
| `text-arrow` | The owner's ban: an arrow glyph (or `->`, `=>`, `»`, `›`) in the text or ::before/::after content of a link, button, `[role=button]` or submit input | |
| `mono-caps` | The owner's ban: text whose first font family is monospace, set in capitals, at 14 px or less with letter-spacing of 0.05 em or more (provisional limits `monoCapsPx`, `monoCapsTrackEm`) | |
| `hover-unguarded` | The owner's ban: a `:hover` rule not inside a media rule naming both `hover: hover` and `pointer: fine`. Says which stylesheets it could not read | |
| `set-unequal` | The owner's rule (items of one set are the same size): siblings with the same tag and classes, each filled or holding media, whose widths or heights differ by more than 2 px (provisional `setTolPx`) | |

Mark an element (and what is inside it) `data-lint-ok` to leave it out of every check, for faults that are meant. Elements under `inert` are skipped.

`occluded`, `contrast-image` and `focus-none` see the viewport only, at the state's scroll; their boxes are viewport px. They take four screenshots and move focus after the images are taken, and put focus and scroll back. Focus is tested after a Shift key press, so `:focus-visible` styles apply. A part that breaks is listed in the report and the other checks still run.

### --protect: sizes that must not drift

```
{ "client": "Acme", "tolerancePct": 2, "items": [
  { "name": "hero product", "selector": ".hero .stage img.product", "states": ["default"],
    "expect": { "390x844": { "w": 428, "h": 526 } }, "tolerancePct": 2 } ] }
```

Each item is measured as the box around all its visible matches, in page px, in the states listed (default: `default` only). The report gives the measured box, the expected one, the drift in width, height and ratio, and `DRIFT` when any is over the tolerance. The tolerance must be stated in the file, per item or once; the tool has no default. Sizes with no expected value are measured and reported, which is how to fill in a new file. It measures image boxes, not the ink inside them.

Lint limits: it sees the page at one scroll position (the state's), so a bar that covers content only after scrolling is not reported unless a state scrolls there. `elementsFromPoint` ignores `pointer-events:none` parts of a bar. Clipping is measured on text boxes, which are taller than the ink, so the vertical tolerance is 20 % of a line; a cut under that is missed, and decorative text cut on purpose is still listed. A clip by an ancestor that does not contain an absolutely positioned child can be over-reported. Transformed (rotated) boxes are measured by their bounding box. It does not see letters touching or Arabic marks colliding. `occluded` counts only pictures as covers (a solid box over text is `sticky-cover`'s job if it is fixed), and anything moving between its screenshots counts as covered. `contrast-image` uses the text's CSS colour; for gradient or clipped text it reads the drawn pixels instead, which lowers the ratio at letter edges. `focus-none` compares computed styles, so a focus style drawn by a script, or on an element other than the control, its pseudo-elements or its parent, is missed. `rtl-physical` reads same-origin stylesheets only (it says how many it could not read) and cannot know whether a one-sided value was meant. `rtl-arrow` cannot tell which way an icon is drawn.

### The ledger: a record that you looked

Every successful `look.mjs` run adds one line to `renders.jsonl`. Two more commands add to `reviews.jsonl`. A hook or a script of your own can read both files to see whether design work was checked.

The ledger folder is `$DESIGNER_LEDGER_DIR` if that is set, else `~/.claude/designer/`. It is created if missing. The session is the first set of `CLAUDE_SESSION_ID` and `CLAUDE_CODE_SESSION_ID`, else `null`.

Paths are absolute with forward slashes, and lower-case on Windows. Times are ISO strings.

**A capture** writes this line to `renders.jsonl`:

```
{"time":"...","session":"...","out":"/abs/out/dir","covers":[{"path":"/abs/page.html","sha256":"..."}]}
```

`covers` lists the page itself, each local HTML, CSS and JS file the page loaded, and any files named in `--covers`. Each has the SHA-256 of its bytes at the end of the run. `--covers a,b` adds files the page does not load, such as a brief or a copy deck. A `--covers` file that is missing stops the run before anything is written.

**Review** records that a judge report of a capture exists (the `designer-judge` agent's report, saved to a file by the lead):

```
node tools/look.mjs review --out <dir> --judge <file>
```

```
{"time":"...","session":"...","out":"/abs/out/dir","judge":"/abs/judge.md"}
```

The older form `--blind <file> --critic <file>` (a blind reviewer plus a critic) still records.

**Unverified** records files you could not check, and why:

```
node tools/look.mjs unverified --files a.html,b.css --reason "no Chrome on this machine"
```

```
{"time":"...","session":"...","files":["/abs/a.html","/abs/b.css"],"unverified":"no Chrome on this machine"}
```

Both go to `reviews.jsonl`. If `--out`, `--judge` (or `--blind`/`--critic`) is missing on disk, or `--files` or `--reason` is empty, the command prints why, exits 2 and writes nothing.

## capture.mjs: study a reference

```
node tools/capture.mjs <url> --out references-captured/<job-name>/<short-name> --sizes 1440x900,390x844
```

`--sizes` is optional and defaults to those two sizes. It scrolls once to load lazy content, then writes `<size>-first-screen.png`, `<size>-full-page.png`, `data.json` and `notes.md`. Fill in `notes.md` with what the site does and how it is made (see `references/craft-library.md` for the fields). A later capture of the same folder never replaces an existing `notes.md`.

Award-level sites often show a preloader for 5 to 20 seconds, and some never fire the load event. In one test, five of eight studio sites gave only a preloader or a blank frame. With waiting, Lusion and Active Theory showed their real first screen (at about 20 s). A local WebGL test drew in headless Chrome, so for those two the fault was timing. Dennis, Resn and Immersive Garden were not tried again.

| Option | Example | What it does |
|---|---|---|
| `--wait-for` | `--wait-for "main h1"` | Waits until that element is shown (has a size and is not hidden), up to `--timeout`. If it never shows, it captures anyway and warns |
| `--wait` | `--wait 8000` | Extra fixed wait in ms after load (and after `--wait-for`) |
| `--frames` | `--frames 0,5000,10000,20000` | First-screen frames at those ms after the page was asked for: `<size>-at-05000ms.png`. Shows the intro over time and when the real page arrives |
| `--timeout` | `--timeout 40000` | Per size: how long to wait for the server's first answer, for the load event and for `--wait-for`. Default 30000. A load that never ends is a warning, not a failure; a server that never answers ends the run |

Every capture reports, per size, how long it waited (`ready` in `data.json`) and what share of the first screen is one colour (`firstScreenOneColourPct`). At 90 % or more (provisional) it warns that the frame may be a preloader. A plain white page can trip it too: look at the image. For an unknown award site, start with `--frames 0,5000,10000,20000 --wait 3000 --timeout 40000`.

## diff.mjs: what changed between two captures

```
node tools/diff.mjs <before.png|dir> <after.png|dir> --out <dir> [--threshold 0.1] [--grid 3x3] [--regions "hero=0,0,390,600;cart=0,740,390,104"] [--aa 1]
```

Two folders compare every PNG with the same name in both (so two `look.mjs` runs of the same states pair up). Writes `<name>-diff.png` (changes in red, darker-in-after in blue, over a faded copy), `diff.md` and `diff.json`: changed pixels and share, the box around all changes, and the share per grid cell and per named region. `--threshold` is pixelmatch's colour distance (0 to 1, default 0.1; smaller is stricter). Anti-aliased edge pixels are ignored unless `--aa 1`. Report only; exit 2 only on bad input. Uses pixelmatch 8.0.0 (ISC licence, `vendor/pixelmatch.mjs` unmodified apart from the file extension, licence in `vendor/pixelmatch-LICENSE.txt`).

Limits: images of different sizes are compared on their shared top-left area (the report says so), so a page that grew in the middle shows everything below as changed. Capture both with motion settled and the same fonts loaded, or animation and font timing count as change.

## arabic-marks.mjs: Arabic marks running into another line

```
node tools/arabic-marks.mjs <url> --out <dir> [--sizes 390x844,1440x900] [--setup js] [--query ?x] [--within "h1,h2"] [--gap 1] [--ink 40] [--label name] [--keep 1]
```

Finds lines of text whose ink touches or overlaps the ink of another line, where at least one line is Arabic: a dot, shadda, hamza or vowel mark running into the line above or below, or into a neighbouring block of text. Every word is wrapped in a span, words are grouped into line units (one line of one block), and units near each other go into different groups. The page is drawn once per group with only that group's text visible, black on white, and every picture, background and border hidden. Only paint changes, not layout. Ink from two units within `--gap` px (default 1) is a finding. It gives both lines (text, element, box), the touching pixel count and where, and writes `<label>-<size>.png` with the touching ink in red. `--within` limits the check to lines inside those elements. `--ink` is the darkness that counts as ink (0 to 255, provisional 40). `--keep 1` also writes each group's picture. Report only: exit 2 on bad input, 1 if a size could not be checked.

Limits: it checks only the screen as it is after `--setup`. Scroll in `--setup` to check text further down. A full-page capture came back blank on a right-to-left test page, and scrolled strips would repeat fixed bars. Text under another layer is skipped (hit test at the middle of each word), so a word inside a `pointer-events: none` layer is skipped too. It does not check:
- marks touching letters of their own line
- text in pictures, canvas, SVG or form fields, or `::before`/`::after`
- marks touching pictures

It wraps words in spans, which could change kerning across a space. It reads `<span>`-wrapped words only after the page settles; a page that redraws itself during the check is reported as not checked.

## Known limits

**Measuring**
- `--measure` scans 16 px around the element box and warns if ink touches that margin. When it warns, the real ink may be larger than reported.
- Measuring does not detect damaged letters. Zoom in and read every logo and every Arabic word.
- It compares the page with the element shown and hidden. An element's own background counts as ink, and faint ink can be missed. Anything animating during the comparison can be counted as ink, so stop or wait out animation first.
- It uses the first match of the selector. A selector cannot contain a comma, because commas separate the list.

**Fonts**
- The unloaded-font warning can false-alarm on Arabic pages. It also listed Arial on a plain test page, because a system font is not a loaded web font. Check the image before acting on it.

**Views**
- The outline view blanks images, video and canvas, and draws one box in their place. Art inside them is not outlined. It works on live text, boxes and inline SVG.
- The blur view shows contrast only. It cannot say what people look at first.

**Sizes and states**
- A size is a viewport in desktop Chrome. It is not a real phone, a real crop or a real print.
- `--state` proves only what you make it show. Look at the image to see whether the button did its job. Each state starts from a fresh page load, but browser storage carries over from one state to the next in the same run: a language switch in one state makes later states (and later sizes) load in that language, so label captures by what they show, not by the state name.
- A state captured during a transition, or with the scroll sweep on, can show a sheet half-faded. Confirm any oddity with a direct timed probe before calling it a defect. Full-page stitched captures also place sticky bars over content that never sits under them on screen.
- Phone sizes: headless Chrome's own `--window-size` cannot go below 500 px wide. `--window-size=390,844 --screenshot` lays the page out at about 500 px and crops it, so phone shots look cut on the right. Take phone shots with `look.mjs` (it emulates the device size).
- Full-page shots of a page with a fixed tab bar or sidebar show the bar in the middle of the page, and reviewers then report it as covering content; hide fixed bars for full-page shots (a `?shot=full` switch in the page works). Charts that animate in on load must be captured after the animation ends: a capture taken at load showed empty line charts and missing bar values.
- For motion, take timed frames with `capture.mjs --frames` or set moments with `look.mjs --state`. See `references/motion.md`.
- Captures are still images. They cannot judge motion.
- `look.mjs` captures the whole page up to 60000 device pixels (provisional limit). A page cut by that limit ends the run as FAILED and says how much was seen. `capture.mjs` stops at 16000 px and records `fullPage.capped`, `cappedAt` and `pageHeight` per size in `data.json`, plus a warning.
- Both tools take tall pages in 1500 px strips and stitch them. A single tall screenshot crashed Chrome ("DevTools connection closed") on image-heavy pages. The stitched PNG is uncompressed-filter, so files are larger than Chrome's. A page that changes while scrolling (sticky or animated parts) can show seams between strips.
- The scroll sweep moves the page itself. Content inside a separate scrolling box is not swept. Images still loading or broken after the sweep are listed as warnings in the report.
- Sites that answer 403, ask for a login or run a bot check are reported and not worked around.
