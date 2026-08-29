# khanooja.com

Personal site for Siddhartha Khanooja. Static Astro build, deployed on
Cloudflare Pages.

The design decisions behind it, and the reasoning for them, are in
`docs/superpowers/specs/2026-08-29-khanooja-site-design.md`. **Read that before
changing content**, particularly section 2, which governs what may be published.

## Running it

```
npm install
npm run dev      # dev server on localhost:4321
npm run build    # prose guard, then astro build into dist/
npm test         # prose guard unit tests
```

Node 22 or later. The dev server daemonizes; stop it with `astro dev stop`.

## All prose lives in `src/content/`

Templates in `src/pages/` and `src/layouts/` hold structure only, never
sentences. The home page thesis, the work index lines and the about page are all
markdown under `src/content/pages/` and `src/content/work/`.

Two reasons. Copy can be edited without touching markup, and the prose guard can
scope itself to markdown without missing anything.

| Collection | What it holds |
|---|---|
| `src/content/work/` | The four case studies. Frontmatter carries `title`, `summary`, `decision`, `measure` and `order`. `decision` is the line on the home page index; `measure` is the value in the monospace column |
| `src/content/writing/` | Heat to Light posts |
| `src/content/pages/` | Standing page prose: `home.md`, `about.md` |

Schemas are in `src/content.config.ts` and are enforced at build time. A case
study missing its `measure` fails the build rather than rendering an empty
column.

## The prose guard

`scripts/check-prose.mjs` runs before every build and fails it on any em dash,
en dash or double hyphen. Plain `-` only. This is a real property of the voice
used across the CVs and LinkedIn profile, and the most likely way a dash gets in
is a paste from one of those.

It is ported from `check_dashes()` in the CV build at
`C:\Users\siddh\Documents\Career\resume-build\`.

**Scope is `src/content/work/` and `src/content/pages/` only**, declared as
`SCAN_GLOBS`. Two deliberate exclusions:

- `src/content/writing/` holds posts published in 2021 and 2022, before this
  rule existed. They are reproduced as written, en dashes included. Editing an
  archive to satisfy a later house style makes it a paraphrase, not a record.
- CSS and TypeScript are never scanned. Custom properties are written
  `--paper`, `--ink`, and a guard pointed at all of `src/` would fail the build
  on its own design tokens.

## Confidentiality

The case studies describe work at a listed financial firm. Specific figures are
classified in spec section 2 as never-publish, cleared, or cleared on a
particular date. **When adding or editing a case study, check a number against
that list before publishing it.** The build cannot catch this; only a person can.

The private digital garden at `garden.khanooja.com` is deliberately not linked
from anywhere on this site. Spec section 9 explains why.

## Deploying

Cloudflare Pages, from `master` on `sidrocks123/khanooja-site`.

| Setting | Value |
|---|---|
| Framework preset | Astro |
| Build command | `npm run build` |
| Build output directory | `dist` |
| Node version | 22 or later |
