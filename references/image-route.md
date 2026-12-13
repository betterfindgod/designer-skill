# Making and checking images

Read before asking an image tool for packaging, cut-outs or scenes. Save every prompt beside its image; cover private details before sending anything to a tool.

## Decide first, per job (ask the owner; do not carry answers between clients)
A photo shoot possible? What may be generated (products customers buy stay real unless the owner says so)? What must the tool never draw (exact brand type, all interface text: set it yourself)? Can the product change (no; only lighting)?

## Rules
- Name ONE real photo of the object as the reference and get it confirmed. A generated scene is never the reference: a model of a product drifts round after round until a photo of the real object is used.
- "More" has a ceiling: raise it, then match sampled values to the reference; no channel clipping, keep falloff and small-print contrast.
- When the real product must stay, cut out the real photo before regenerating it (a regenerated product comes back distorted).
- Finish every made image: composite, grade, cut down, set type live, then ask the judge "does this read as AI?". What matters is how it is made and presented, not which tool made it.
- Options differ in idea, not finish, and leave calm space where live type sits.

## The prompt
Job and use; each reference by role (what it proves, what to ignore); keep, then change; numbers for layout; how the material behaves (ink sits in the paper, creases run through the print); the failure being avoided; one try plus one targeted retry; honest defects and exact file names back. Prefer editing the client's real photo.

## Cut-outs
Prompt, the same for every item, changing only the file (adapt the lighting line to the source photos):

> Cut out the product in the attached photo for use on a website. The product does not change: keep its shape, angle, parts and position exactly, and keep any printed words letter for letter; add, remove or redraw nothing. Lighting may be corrected for the web only: no colour cast, even light, true colour, not oversaturated. Make the background fully transparent using the tool's transparency setting (never a checkerboard or flat colour). Anything the product sits in or on stays whole, and clear materials stay clear. Crisp edges, no halo. Same size and position in the frame, same aspect ratio, largest output size, nothing touching the edge.

Test the hardest items first (reflective, clear, background-coloured). Read the alpha channel yourself. Run the rest in small batches and compare each with its original. Placement, scale and tilt happen in the page. To move parts separately, ask for one image per layer in the same frame; never split an image yourself.

## Checking against the original
Align and score fine detail only (so light changes do not count), find the worst area, then look at every item beside its original on the site's colours. Record size, how many were looked at closely, and how chosen.

## Exact brand lettering
Measure the real print as ratios (letter height, gap, line spacing, angle) and check every result against them. Fresh session, very short prompt; extract from a photo showing plenty of the object; give the real font as a picture ("Replace every word in the first image with the word in the second image, using exactly its letter shapes"). Show candidates beside the real thing on one board. Each further edit adds artefacts: edit from the earliest good version.
