# Arabic

Read before composing anything with Arabic, and again before the owner sees it.

## Rules

- Think in the audience's script. Arabic is a design material, not a caption.
- Read every Arabic line zoomed in. The owner caught overlapping marks and weak font choice this way. Measuring does not detect them.
- Build Arabic as its own composition: its own line spacing, its own number order, size judged by eye at real size. Do not calculate size from Latin small-letter height. Latin capitals beside it read larger.
- Give Arabic no letter spacing and no browser-made bold or slant. Justify with word space and only sparing kashida. The browser-made styles part is an inference from Khajeh and Sakkal.
- Test line spacing with real words, every dot and any vowel marks at final size, starting above the Latin value. Zoom in on every line. No sourced number exists, so label any result as a house number.
- Heritage comes from one named source. Write what was taken and why it works. "Arabic calligraphy in general" does not count. Popular sources such as soap-opera credits and 1960s to 70s posters do count. The Arab world is not one place: look for a source from the client's own country.
- When Arabic needs emphasis, use a real weight or another real face, never a browser-made style.
- **Decide the digit system once per client, per language, and write it in the job's `client-facts/` file for that client.** Arabic-Indic (٣٠) or Western (30), for prices, codes, times and counts; a client may keep one kind Western on purpose (e.g. an order code that must match a printed slip), but that is a recorded choice, not an accident. Until it is decided, list every number on the page with its digit system and ask the owner once. Mixed digits left undecided keep coming back in reviews.
- **Keep numbers whole in right-to-left text.** Arabic-Indic and Western digits sort differently in a bidi line (Unicode classes AN and EN; W3C internationalization and alreq 6.1.2), so a range like "20-35" can display as "35-20", and punctuation can land on the wrong side. Put every price, code, range and phone number in its own isolated span (`<bdi>` or `dir="ltr"` on a span), set `lang` and `dir` once on `<html>`, and use `dir="auto"` on text inputs. Read every number after rendering. (A reversed range is a common review finding.)

## Right to left: what flips and what does not

Check this on every Arabic page. `tools/look.mjs --lint` already lists left and right CSS on layout, arrows pointing the wrong way, mixed digits and flipped ranges; the rest is checked by eye. Sources: W3C "Structural markup and right-to-left text" (logical start and end); the motion list is common practice, and the Apple and Material pages could not be read, so verify it against Apple's Human Interface Guidelines before treating it as settled.

- **Flips:** layout order, reading direction, progress that fills, sheets and slide-ins (they enter from the start edge, which is the right in Arabic), Back transitions, carousels and their swipe direction.
- **Does not flip:** numbers and number ranges, codes, phone numbers, logos and wordmarks, photos and food, media controls (play, pause), clocks and time axes, check marks, and anything that shows a real-world direction.
- **A left-to-right number style must not move its box.** A `.num { direction: ltr }` rule on a price or count badge that is also absolutely placed makes `inset-inline-*` resolve to the wrong side in Arabic, so the badge lands on the price. Put `direction: inherit` on the placed box and keep left to right only on the digits inside. Seen repeatedly in a point-of-sale app.
- **Number pads do not flip.** Set `direction: ltr` on every keypad, so 1-2-3 reads left to right in Arabic too, and use one phone layout (1-2-3 on top) for every pad in the product. In a point-of-sale app the pads mirrored in Arabic and each builder had picked a different layout.
- **Check by eye:** icon arrows, since the lint cannot tell which way an icon is drawn. A label tied to an approved photo goes to the owner before it is flipped.

## Seen on one fictional ticket

No native Arabic reader has checked any of this.

- Arabic mirrored from English read badly to a blind reviewer. It was rebuilt with Kufam and an Arabic-Indic numeral.
- Small Arabic-Indic zeros and the decimal mark were hard to read, so small values went back to Western digits. Whether to mix digit systems is still open.
- Wording, digit system and any doubtful phrase go to the owner or a native reader. Say so in the report if none has read it.

## Try and report

Not rules. Say whether each changed a decision.

- Pair Arabic and Latin by a named concept. Prefer a family drawn together or a documented pair. Show both at the same size.
- Geometric Arabic faces are not banned, but do not call one heritage Kufi without checking. Be strict in long text and freer in display.
- Equal emphasis in Arabic: try a real weight or another real face and report which held up.
- Bending Arabic proportions toward Latin harmed text in one study but was done on purpose for short signage. Try it only in short display use.
- Test overlap on real Arabic before using it, since joined letters and dots are likely more fragile. This is an untested guess.
