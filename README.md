# designer-skill

A design skill for Claude Code and Codex. It gives an agent a designer's way of working on websites, interfaces, brands and visual work, in English or Arabic: taste rules, one way of working (references first, key frames before code, one owner per piece, a deep build-and-judge loop), a judge prompt that predicts the owner's verdict, and Node tools that render a page and report what is really on screen (layout lint, contrast, Arabic mark collisions, before/after diffs).

"The owner" throughout is the person the skill works for: the one who picks references and accepts work.

## Requirements

- Node 18 or newer
- Google Chrome or Chromium. The tools look in the usual install places on Windows, macOS and Linux; set `CHROME_PATH` to the browser executable if yours is elsewhere.

## Install for Claude Code

```
git clone https://github.com/betterfindgod/designer-skill ~/.claude/skills/designer
mkdir -p ~/.claude/agents
cp ~/.claude/skills/designer/agents/designer-judge.md ~/.claude/agents/
```

Start a new session; the skill loads as `designer`, and the judge runs as the `designer-judge` agent.

## Install for Codex

```
git clone https://github.com/betterfindgod/designer-skill ~/.codex/skills/designer
```

Codex has no `designer-judge` agent: run the judge by giving `reviewers/judge.md` (with the rendered images and `report.md`) to a fresh session or subagent that did not make the work.

## First command

From the skill folder:

```
node tools/look.mjs <page.html or URL> --out checks/first --lint
```

It writes screenshots at several sizes, an outline view and `checks/first/report.md`. Then open the pictures and look. All tool options are in `tools/README.md`. Run the tool tests with `node tests/tools-check.mjs`.

`look.mjs` also appends a small record of each run to `~/.claude/designer/` (set `DESIGNER_LEDGER_DIR` to change it).

## Make it yours

- `references/verdicts.md` ships empty: add your owner's verdicts as they come. It is the judge's calibration set.
- `references/model-defaults.md` holds rejected looks from one owner; add your own in the same form.
- Keep client facts per job in a `client-facts/` folder of your own, outside this repo.

## Third-party code

`tools/vendor/` holds unmodified copies of axe-core (MPL-2.0, `tools/vendor/axe-LICENSE.txt`) and pixelmatch (ISC, `tools/vendor/pixelmatch-LICENSE.txt`). Their licences apply to those files.

## Licence

MIT, see `LICENSE`.
