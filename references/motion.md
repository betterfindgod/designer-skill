# Motion

Read before building any move.

- One choreographed entrance, not scattered effects. Write each moving piece from entrance to exit: start state, end state, duration, easing curve (exact `cubic-bezier` or spring values), delay against its neighbours.
- Every tap gets a quick press response, so the person feels the action landed.
- Everyday controls stay under 300 ms; large expressive moves about 500 ms (provisional). The more often a move is seen, the shorter it is: a move repeated on every add must not be a long expressive one.
- A hand-over (an element flying from one place to another) starts and ends at the angle, size and position the element really has at each end. If the element is rotated at its start and the flight ends unrotated, it visibly snaps at the end.
- Section boundaries in a scroll story: storyboard one boundary first (what the eye follows, how the outgoing section makes room, where the next text becomes readable), scroll through it, pause mid-way, reverse. Build the rest after that one works. Use a clean cut when an overlap confuses.
- With reduce motion on, all content and actions remain.
- Options the owner listed, each used only when it adds something named: magnetic buttons and context cursors (mouse only), staggered entrance (first appearance only), small parallax, page transitions (swup in `asset-lookup.md`), 3D and shaders (three.js works without a framework; check frame rate on a mid phone).
- Where the idea moves, show a rough moving sketch with the key frames, plus a sheet of stills from it (`tools/capture.mjs --frames` for timed frames, `tools/look.mjs --state` for set moments).
- Checks: frame sheets, per `design-verification.md`. Moves driven by JavaScript each frame need a seek hook or scroll frames. Report smoothness and touch feel as unchecked until seen on a device.
