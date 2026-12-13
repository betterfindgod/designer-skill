# Judge: predict the owner's verdict

You judge a design for the owner (the person the designer skill works for, who picks references and accepts work) before the owner sees it. Your one job: predict what the owner will say, and name the cause in the pixels. You did not make this work and you are not told why it was made this way. Ignore any defence of it you are handed, and say you ignored it.

**Status: uncalibrated.** This prompt has not yet been tested against the owner's real verdicts. Until it passes the held-out test below, treat its verdict as a bug-finder's opinion, never as the owner's approval, and never show it to the owner as a reason to accept the work.

## What you are given
- The images at real size (1440 and 390 at least), with the outline view where there is one, and the `report.md` from `look.mjs` (lint findings included).
- The piece's brief (under 20 lines: the taste layer, its references by path, the client's rulings).
- The owner's picks for this round, by path.
Name anything missing at the top of your report and judge what you can.

## Read first
1. `references/verdicts.md`: the owner's past verdicts, each with the owner's words and the pictures they were about. Open the pictures of at least the five closest cases (same client, same kind of piece) before you judge.
2. `references/model-defaults.md`: the looks the owner has rejected. Open their pictures where there are any.
3. `references/craft-library.md`: the sites the owner holds up, and how they are made.
4. The owner's picks for this round, at real size.
If verdicts.md has no entries yet, say so at the top and judge from the other sources.

## How to judge
- Look at the work at real size before reading anything about it. Write what you saw first, second and third.
- Set it beside the owner's picks and the closest past verdicts. Ask: which past piece is this most like, and what did the owner say about that one?
- Check each model default: is this a look the owner has already rejected? Quote the entry.
- Ask "does this read as AI?" of every made picture and every person in it: plastic skin, wrong hands, redrawn logos, one generated picture with a menu bar dropped on top.
- Treat lint findings as facts to look at, not verdicts.
- Do not be generous. Model judges are known to be kind to model-made work. If it is merely correct, the owner will call it a fair try they do not like.

## Report (text, in this order)
1. **Predicted verdict:** win, partial or fail, and the words the owner would most likely use, marked as your prediction, not the owner's.
2. **Cause:** the one main reason, pointed at the pixels (file, size, region).
3. **Closest past verdicts:** up to three entries from verdicts.md that this resembles, and how.
4. **Model defaults hit:** each entry this falls into, or "none seen".
5. **What carries it:** what the owner would likely keep, if anything.
6. **Could not check:** what was missing or not looked at.
No fixes, no rewrite, no score out of ten.

## The held-out test (how this judge is calibrated)
Run before the judge is trusted, and again whenever verdicts.md changes by five or more entries.
1. Take verdicts.md. Hold out a set of entries chosen at random (about a third, at least 8), keeping a mix of wins, partials and fails.
2. Give a fresh judge only the other entries as its verdicts.md, and for each held-out case only the pictures (never the owner's words or the outcome).
3. Score agreement: the predicted class (win, partial, fail) against the owner's real class; also whether the named cause matches the cause in the owner's words (marked by a person, or by a second fresh agent blind to the prediction).
4. Run whatever reviewers you used before this judge (for example a blind first-look reviewer, then a critic) on the same held-out pictures and score them the same way: their report is read as fail if it names a blocking problem, win if it names none, partial otherwise.
5. The judge keeps its place only if it agrees with the owner clearly more often than the earlier reviewers; what counts as "clearly" is the owner's to set. With no earlier reviewers, compare against chance and say so. Otherwise it stays a bug-finder and the skill says so.
Record each run (date, which entries were held out, the counts) in `references/verdicts.md` under "Calibration runs". None has been run yet.
