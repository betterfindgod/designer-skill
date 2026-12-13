# Craft library: how the sites the owner holds up are made

Load when writing an idea, a type pairing or a motion spec, or when the judge compares work to the bar. Each entry: its one idea, type pairing, grid, easing and durations, what it removed, and where to see it.

**Limits.** No web browsing was done to write this file. Values come from research notes on award sites and from reference boards whose numbers were read by eye off captures (about ±4 px), not from CSS. "Not recorded" means no source gives the value. The captures were still frames, so no easing curve or duration below was measured; for motion, open the live site. Capture a site yourself with `tools/capture.mjs <url> --out <dir> --sizes 1440x900,390x844` before comparing against it.

Add the sites your own owner holds up in the same form.

## Restaurant sites worth studying

### Delice (Monument; Awwwards HM 24 Sep 2026)
- **One idea:** one photo cut to a shape of its own (an organic blob), with one real object, a fork, breaking out of the shape's edge, so the layers feel physical.
- **Type pairing:** condensed, light, high-contrast serif headline about 100-110 px at 1440 (line-height about 1.0, line sizes vary), subhead 18 px, body 16/24; script wordmark. Face names not recorded.
- **Grid:** 64 px margins at 1440, 32 at 390; two columns split on the centre line (720). Thin top rule at y≈52, centred nav at y≈110, four joined buttons centred at y≈820-868.
- **Easing and durations:** not recorded.
- **What it removed:** everything but one focal point; about 40% of the frame is untouched cream ground. Eye: plate, headline, buttons.

### Thunder Buns (Studio Kogel; Awwwards HM 12 Nov 2026)
- **One idea:** the type is the picture: a huge centred headline over full-bleed food video, with the brand's own drawn marks (lightning bolts, a pink tilted "ORDER NOW" tag) placed on the words, not beside them.
- **Type pairing:** heavy uppercase condensed headline about 115 px at 1440 (line-height about 0.98), about 60 px at 390. Face names not recorded.
- **Grid:** centred axis only; margins about 24-32 px. Logo pill left, order and menu pills right.
- **Easing and durations:** not recorded. A ticker runs at the top.
- **What it removed:** empty space; energy is the point. One colour family. Every page reuses one button shape and one mark.

### Pizza Amici (Dylan Brouwer; Webflow + GSAP; Awwwards HM 5 Jul 2026)
- **One idea:** every element is an object from their world (ticket, polaroid, badge), each with its own small tilt and shadow; a facts bar gives real information.
- **Type pairing:** condensed headline about 60 px inside a hexagon badge; drawn script line. Face names not recorded.
- **Grid:** navy facts bar 36 px; white nav card inset 18 px; framed boxes; collapses to a stack at 390 (badge, then photo).
- **Easing and durations:** not recorded (GSAP is in its stack).
- **What it removed:** little: about six focal points. Worth taking: the facts strip and the objects, not the six focal points.

### Words and picture as one drawing: Cuphead, Ghibli Museum, the cake in Kiki's Delivery Service
- **One idea:** words and picture are one drawing or one object. Cuphead: every letter and figure drawn in one ink. Ghibli Museum: a pen drawing with a hand-written line beside it on a plain page. Kiki cake: the words are piped onto the cake; the object carries its own name.
- **Type pairing:** hand-drawn or piped lettering; not recorded as faces. **Grid, easing:** not recorded.
- **What it removed:** any type set apart from the picture.
- **Capture:** still images, not site captures.

## Award sites from the research (not captured)
None of these was captured. Each is from published case studies and juror notes, read as text.

### Siena Film Foundation (Awwwards SOTD 18 Mar 2025, 7.9)
- **One idea:** cinema plus Tuscan neo-romanesque architecture, carried by every component: a filmstrip slider, a menu styled as a cinema ticket, theatre-signage animations, a striped preloader.
- **Type pairing:** not recorded. **Grid:** not recorded.
- **Easing and durations:** not recorded; directional blur whose strength follows slider speed; motion guidelines set early. GSAP, Lenis, Webflow + Three.js.
- **What it removed:** ideas "stripped back to their essence".
- **Capture:** none.

### MindMarket (KOKI-KIKO, case study 11 Feb 2026)
- **One idea:** a "thread" motif sets the scroll pacing; motion planned with the content, not added at the end.
- **Type pairing, grid, easing:** not recorded. Rive micro-animations on Intersection Observer; Locomotive Scroll. 85 homepage elements placed by hand.
- **What it removed:** stock and generated pictures: "no stock imagery or AI-generated visuals".
- **Capture:** none.

### Immersive Garden, own site (case study 4 Mar 2025)
- **One idea:** not recorded beyond a 3D world built in Blender/Houdini/ZBrush.
- **Type pairing, grid, easing:** not recorded. GSAP, Lenis.
- **What it removed:** they "spent more time removing elements than adding them."
- **Capture:** none.

### Lando Norris (OFF+BRAND; Awwwards Site of the Year 2025)
- **One idea:** not recorded in the sources read.
- **Type pairing, grid, easing:** not recorded. Webflow + WebGL + Rive.
- **What it removed:** not recorded. Process note: built nearly whole before the client saw it, in under two months.
- **Capture:** none.

### 100 Lost Species (Rough Works)
- **One idea:** 100 species in 100 seconds, with a timer that keeps running; "the only real interaction is scrolling". Watercolour art direction; sound by Mooders, "subtle… without overpowering".
- **Type pairing, grid, easing:** not recorded.
- **What it removed:** every interaction but scroll. AI used "as a tool but never as a shortcut", invisible in the result.
- **Capture:** none.

### Farm Minerals
- **One idea:** a fixed story order, Problem, Explanation, Evidence, Application. Raw material from video and image models, composited in Photoshop.
- **Type pairing, grid, easing:** not recorded; motion "kept restrained". Figma, then Webflow.
- **What it removed:** motion beyond the story.
- **Capture:** none.

### Stefan Vitasović, portfolio (Codrops, Mar 2025)
- **One idea:** Swiss print principles in motion: repeating "motion motifs".
- **Type pairing:** not recorded as faces; words split into characters that slide into masks.
- **Grid:** Swiss offset grids.
- **Easing and durations:** not recorded.
- **What it removed:** WebGL on phones (native video instead).
- **Capture:** none.

## What runs through all of them
- One idea carried by every component, not one effect.
- Type is the structure: one display face used hard, with big jumps in size (Delice 110 px over 16 px body; Thunder Buns 115 px).
- Layers made by a designer: a shaped picture, one object crossing an edge, type set live. Not one generated picture with a bar on top.
- Something taken away: ground left empty (Delice), interactions cut (100 Lost Species), elements removed (Immersive Garden).
- Juror floor from the research, for any of these: 60 fps, LCP under 2.5 s, reduced motion honoured, only transform and opacity animated.
