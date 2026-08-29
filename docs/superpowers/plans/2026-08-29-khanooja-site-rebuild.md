# khanooja.com Rebuild Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rebuild khanooja.com from a single static business card into an Astro site that opens with a positioning thesis and backs it with four case studies, an about page and a writing section.

**Architecture:** Astro static site with typed content collections. All prose lives in `src/content/` as markdown; `src/pages/` and `src/layouts/` hold structure only. A pre-build prose guard fails the build on em dashes, en dashes and double hyphens. Fonts are self-hosted. Output is static HTML with zero client JavaScript, deployed on the existing Cloudflare Pages connection.

**Tech Stack:** Astro 7.2.9, Node 26.7 (`node:test` runner, no test framework dependency), `@fontsource-variable/archivo` 5.3.0, `@fontsource-variable/newsreader` 5.3.0, `@fontsource/ibm-plex-mono` 5.3.0 (static, no variable build published).

**Spec:** `docs/superpowers/specs/2026-08-29-khanooja-site-design.md`

## Global Constraints

Every task's requirements implicitly include this section.

- **No em dashes, en dashes, or double hyphens in any prose.** Plain `-` only. Enforced by `scripts/check-prose.mjs` from Task 1 onward.
- **All prose lives in `src/content/`.** Templates in `src/pages/` and `src/layouts/` contain structure only, never sentences. This is what lets the prose guard scope to markdown without losing coverage.
- **Never publish** (spec section 2): Night Owl AUM (Rs 760 Cr), the Rs 2,200 Cr roadmap, the projected 15% analyst reduction and 210-analyst function size, the 5,000-user pilot and its September 2026 date, the 10,000-user MCP pilot, Rs 250 Cr on Trade Guide Signal, the 14.5M StratX client base, that Night Owl or agentic trading are pre-production, the +25% retention and +23% acquisition lifts, and the ~200 hours per manager per month.
- **Cleared for publication:** 5.5 weeks against 24, p95 4.3s to 1.8s, 62% input token cost reduction, 95% single-turn and 83% multi-turn intent classification, 34 strategies, 15 StratX APIs, the 3,400-participant survey, the Gemini two-tier design, all Goldman Sachs and HSBC dollar figures.
- **Attribution is exact** (spec section 3): Apple Card was *implemented* as final owner of the production decision layer, never *owned*. The APR redesign was *delivered*, agreed with Apple and Goldman managing directors. US deposits: *sole implementation point of contact*. Night Owl: he *joined a colleague's initiative* and led it as techno-functional lead. "managing directors" stays lowercase.
- **Soft-foundation numbers keep their hedge:** $65M is always "projected". The 2.7-point win-rate lift and the ~3,000 MCP hours are not used at all.
- **StratX is defined at first mention on every page that names it**, once per page. Visitors arrive from search on any route.
- **No external network requests from the built site.** No Google Fonts, no CDNs, no analytics.
- **Accessibility floor:** responsive to 320px, visible keyboard focus, `prefers-reduced-motion` respected, `--ink-faint` never used for load-bearing text.

---

### Task 1: Prose guard

The build-time enforcement of the dash rule, ported from `check_dashes()` in the resume build. Pure logic, so it is built test-first and is the foundation every later task depends on.

**Files:**
- Create: `package.json`
- Create: `scripts/check-prose.mjs`
- Test: `scripts/check-prose.test.mjs`

**Interfaces:**
- Consumes: nothing.
- Produces: `findViolations(text: string) => Array<{line: number, column: number, match: string}>` and `checkFiles(paths: string[]) => Array<{file: string, line: number, column: number, match: string}>`, both named exports of `scripts/check-prose.mjs`. The module also runs as a CLI when invoked directly, exiting 1 on any violation.

**Design note.** A naive `--` search cannot be used directly on markdown: YAML frontmatter delimiters and markdown horizontal rules are `---`, which contains `--`, and would fail every file. The rule is therefore: **a line whose trimmed content is three or more hyphens and nothing else is skipped**; every other line is checked in full, including frontmatter values such as `summary:` and `decision:`, because those are prose that renders on the site.

- [ ] **Step 1: Create `package.json`**

```json
{
  "name": "khanooja-site",
  "version": "1.0.0",
  "private": true,
  "type": "module",
  "scripts": {
    "test": "node --test \"scripts/**/*.test.mjs\"",
    "check:prose": "node scripts/check-prose.mjs",
    "build": "npm run check:prose && astro build",
    "dev": "astro dev",
    "preview": "astro preview"
  }
}
```

- [ ] **Step 2: Write the failing test**

Create `scripts/check-prose.test.mjs`:

```javascript
import test from 'node:test';
import assert from 'node:assert/strict';
import { findViolations } from './check-prose.mjs';

test('flags an em dash', () => {
  const found = findViolations('A system decides — a person is accountable.');
  assert.equal(found.length, 1);
  assert.equal(found[0].match, '—');
  assert.equal(found[0].line, 1);
});

test('flags an en dash', () => {
  const found = findViolations('2021–2022');
  assert.equal(found.length, 1);
  assert.equal(found[0].match, '–');
});

test('flags a double hyphen inside prose', () => {
  const found = findViolations('the model -- and its cost');
  assert.equal(found.length, 1);
  assert.equal(found[0].match, '--');
});

test('allows a plain hyphen', () => {
  assert.deepEqual(findViolations('techno-functional lead, 0-to-1'), []);
});

test('skips frontmatter delimiters and horizontal rules', () => {
  const doc = '---\ntitle: Night Owl\n---\n\nBody text.\n\n---\n';
  assert.deepEqual(findViolations(doc), []);
});

test('still checks frontmatter values', () => {
  const doc = '---\nsummary: a co-pilot — for fund managers\n---\n';
  const found = findViolations(doc);
  assert.equal(found.length, 1);
  assert.equal(found[0].line, 2);
});

test('reports line and column of each violation', () => {
  const found = findViolations('clean line\nbad — line\n');
  assert.equal(found.length, 1);
  assert.equal(found[0].line, 2);
  assert.equal(found[0].column, 5);
});

test('reports every violation on a line', () => {
  assert.equal(findViolations('a — b -- c').length, 2);
});
```

- [ ] **Step 3: Run the test to verify it fails**

Run: `npm test`
Expected: FAIL, `Cannot find module ... check-prose.mjs`.

- [ ] **Step 4: Write the implementation**

Create `scripts/check-prose.mjs`:

```javascript
import { readFile, glob } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import process from 'node:process';

const FORBIDDEN = /—|–|--/g;
const DELIMITER = /^-{3,}$/;

export function findViolations(text) {
  const out = [];
  text.split('\n').forEach((line, i) => {
    if (DELIMITER.test(line.trim())) return;
    FORBIDDEN.lastIndex = 0;
    let m;
    while ((m = FORBIDDEN.exec(line)) !== null) {
      out.push({ line: i + 1, column: m.index + 1, match: m[0] });
    }
  });
  return out;
}

export async function checkFiles(paths) {
  const out = [];
  for (const file of paths) {
    const text = await readFile(file, 'utf8');
    for (const v of findViolations(text)) out.push({ file, ...v });
  }
  return out;
}

async function main() {
  const paths = [];
  for await (const entry of glob('src/content/**/*.md')) paths.push(entry);
  const violations = await checkFiles(paths);
  if (violations.length === 0) {
    console.log(`check-prose: ${paths.length} files clean`);
    return;
  }
  for (const v of violations) {
    const name = v.match === '--' ? 'double hyphen'
      : v.match === '—' ? 'em dash' : 'en dash';
    console.error(`${v.file}:${v.line}:${v.column}  ${name}`);
  }
  console.error(`\ncheck-prose: ${violations.length} violation(s). Use a plain hyphen.`);
  process.exit(1);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) await main();
```

- [ ] **Step 5: Run the test to verify it passes**

Run: `npm test`
Expected: PASS, 8 tests.

- [ ] **Step 6: Verify the CLI exits 0 with no content directory yet**

Run: `mkdir -p src/content && npm run check:prose`
Expected: `check-prose: 0 files clean`, exit 0.

- [ ] **Step 7: Commit**

```bash
git add package.json scripts/check-prose.mjs scripts/check-prose.test.mjs
git commit -m "Add prose guard enforcing the plain-hyphen rule"
```

---

### Task 2: Astro scaffold, design tokens, base layout

Gets a building site with the Instrument visual system in place, rendering the name only. Everything after this is content.

**Files:**
- Create: `astro.config.mjs`
- Create: `src/styles/tokens.css`
- Create: `src/styles/base.css`
- Create: `src/layouts/Base.astro`
- Create: `src/pages/index.astro`
- Delete: `index.html` (the old single-page site)
- Modify: `package.json` (dependencies)

**Interfaces:**
- Consumes: the `build` script from Task 1.
- Produces: `Base.astro`, accepting props `{ title: string, description: string }` and a default `<slot />`. Every later page wraps its content in it.

- [ ] **Step 1: Install dependencies**

```bash
npm install astro@7.2.9
npm install @fontsource-variable/archivo@5.3.0 @fontsource-variable/newsreader@5.3.0 @fontsource/ibm-plex-mono@5.3.0
```

Note: IBM Plex Mono has no variable build published, so the static package is correct and weights 400 and 500 are imported individually.

- [ ] **Step 2: Create `astro.config.mjs`**

```javascript
import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://khanooja.com',
  build: { inlineStylesheets: 'always' },
  prefetch: false,
});
```

- [ ] **Step 3: Create `src/styles/tokens.css`**

```css
:root {
  color-scheme: light;

  --paper:        #E7EAED;
  --paper-raised: #F2F4F6;
  --ink:          #12171B;
  --ink-muted:    #4E5A63;
  --ink-faint:    #7B8791;
  --rule:         #C0C8CE;
  --signal:       #0E5C55;
  --signal-wash:  #B7E0DA;

  --display: 'Archivo Variable', system-ui, sans-serif;
  --body:    'Newsreader Variable', Georgia, serif;
  --mono:    'IBM Plex Mono', ui-monospace, monospace;

  --measure: 62ch;
  --gutter:  clamp(1.25rem, 5vw, 3.5rem);
}
```

- [ ] **Step 4: Create `src/styles/base.css`**

```css
*, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

html { -webkit-text-size-adjust: 100%; }

body {
  background: var(--paper);
  color: var(--ink);
  font-family: var(--body);
  font-weight: 300;
  font-size: 1.0625rem;
  line-height: 1.62;
  padding: clamp(2rem, 6vw, 4.5rem) var(--gutter);
}

.shell { max-width: 46rem; margin: 0 auto; }

.eyebrow {
  font-family: var(--mono);
  font-size: 0.6875rem;
  font-weight: 500;
  letter-spacing: 0.17em;
  text-transform: uppercase;
  color: var(--ink-muted);
  display: flex;
  justify-content: space-between;
  gap: 1rem;
  flex-wrap: wrap;
  border-bottom: 1px solid var(--rule);
  padding-bottom: 0.6rem;
  margin-bottom: 2.5rem;
}

h1, h2, h3 {
  font-family: var(--display);
  font-weight: 600;
  letter-spacing: -0.028em;
  line-height: 1.08;
}

h1 { font-size: clamp(2rem, 6vw, 3rem); }
h2 { font-size: 1.375rem; margin-top: 2.75rem; margin-bottom: 0.75rem; }

p { max-width: var(--measure); }
p + p { margin-top: 1.15em; }

a { color: var(--signal); text-decoration-thickness: 1px; text-underline-offset: 2px; }
a:focus-visible { outline: 2px solid var(--signal); outline-offset: 3px; border-radius: 2px; }

.mono { font-family: var(--mono); font-size: 0.78rem; font-variant-numeric: tabular-nums; }

@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after { animation: none !important; transition: none !important; }
}
```

- [ ] **Step 5: Create `src/layouts/Base.astro`**

```astro
---
import '@fontsource-variable/archivo';
import '@fontsource-variable/newsreader';
import '@fontsource/ibm-plex-mono/400.css';
import '@fontsource/ibm-plex-mono/500.css';
import '../styles/tokens.css';
import '../styles/base.css';

interface Props { title: string; description: string; }
const { title, description } = Astro.props;
const canonical = new URL(Astro.url.pathname, Astro.site).href;
---
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>{title}</title>
    <meta name="description" content={description} />
    <link rel="canonical" href={canonical} />
    <meta property="og:title" content={title} />
    <meta property="og:description" content={description} />
    <meta property="og:type" content="website" />
    <meta property="og:url" content={canonical} />
  </head>
  <body>
    <div class="shell"><slot /></div>
  </body>
</html>
```

- [ ] **Step 6: Create a minimal `src/pages/index.astro`**

```astro
---
import Base from '../layouts/Base.astro';
---
<Base title="Siddhartha Khanooja" description="Product and AI in capital markets.">
  <div class="eyebrow"><span>Siddhartha Khanooja</span><span>Mumbai</span></div>
  <h1>Siddhartha Khanooja</h1>
</Base>
```

- [ ] **Step 7: Remove the old single-page site**

```bash
git rm index.html
```

- [ ] **Step 8: Build and verify**

Run: `npm run build`
Expected: `check-prose: 0 files clean`, then a successful Astro build writing `dist/index.html`.

- [ ] **Step 9: Verify no external font requests shipped**

Run: `grep -rE "fonts\.(googleapis|gstatic)\.com|cdnjs|jsdelivr|unpkg" dist/ || echo "no external requests: OK"`
Expected: `no external requests: OK`.

- [ ] **Step 10: Commit**

```bash
git add -A
git commit -m "Scaffold Astro site with the Instrument design tokens"
```

---

### Task 3: Content collections and schemas

Defines the typed content layer. Schemas are the guard that stops a case study shipping without the pieces the home page index needs.

**Files:**
- Create: `src/content.config.ts`
- Create: `src/content/pages/home.md`
- Test: `scripts/schema.test.mjs`

**Interfaces:**
- Consumes: nothing from earlier tasks.
- Produces: three collections. `work` entries have `{ title, summary, decision, measure, order }` where `order` is a number controlling home page sequence. `writing` entries have `{ title, date, summary }`. `pages` entries have `{ title, description }`. Later tasks read these via `getCollection('work')`, `getCollection('writing')` and `getEntry('pages', 'home')`.

- [ ] **Step 1: Create `src/content.config.ts`**

```typescript
import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const work = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/work' }),
  schema: z.object({
    title: z.string(),
    summary: z.string(),
    decision: z.string(),
    measure: z.string(),
    order: z.number().int().positive(),
  }),
});

const writing = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/writing' }),
  schema: z.object({
    title: z.string(),
    date: z.coerce.date(),
    summary: z.string(),
  }),
});

const pages = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/pages' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
  }),
});

export const collections = { work, writing, pages };
```

- [ ] **Step 2: Create `src/content/pages/home.md`**

The thesis, per spec section 5. Note the deliberate absence of any dash.

```markdown
---
title: Siddhartha Khanooja
description: I build AI products for capital markets. Seven years across HSBC, Goldman Sachs and Motilal Oswal.
---

I build AI products for capital markets. At Goldman Sachs I implemented the credit and fraud rules that decided every Apple Card application. Now I build the AI that sits between an investor and a trade.

Both are the same problem: a system decides, a person is accountable, and a wrong output cannot be taken back.
```

- [ ] **Step 3: Write the failing schema test**

Create `scripts/schema.test.mjs`. This asserts the build rejects incomplete content, which is the behaviour the schema exists for.

```javascript
import test from 'node:test';
import assert from 'node:assert/strict';
import { writeFile, rm } from 'node:fs/promises';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';

const run = promisify(execFile);
const BAD = 'src/content/work/__schema_probe__.md';

test('a work entry missing `measure` fails the build', async (t) => {
  t.after(() => rm(BAD, { force: true }));
  await writeFile(BAD, [
    '---',
    'title: Probe',
    'summary: A probe entry.',
    'decision: A probe decision line.',
    'order: 99',
    '---',
    '',
    'Body.',
  ].join('\n'), 'utf8');

  await assert.rejects(
    () => run('npx', ['astro', 'build'], { shell: true }),
    (err) => /measure/i.test(String(err.stderr) + String(err.stdout)),
  );
});
```

- [ ] **Step 4: Run the test to verify it fails**

Run: `node --test scripts/schema.test.mjs`
Expected: FAIL. `src/content/work` does not exist yet, so the build error will not mention `measure`.

- [ ] **Step 5: Create the collection directories with one valid entry**

```bash
mkdir -p src/content/work src/content/writing
```

Create `src/content/work/agentic-trading.md` as a stub so the collection is non-empty. The body is written properly in Task 5.

```markdown
---
title: Agentic trading on StratX
summary: A natural-language layer for placing multi-leg option strategies.
decision: Why the intent parser deliberately does not use the model.
measure: p95 4.3s to 1.8s
order: 1
---

Body written in Task 5.
```

- [ ] **Step 6: Run the test to verify it passes**

Run: `node --test scripts/schema.test.mjs`
Expected: PASS. The build fails on the probe file and the error names `measure`.

- [ ] **Step 7: Verify the clean build still succeeds**

Run: `npm run build`
Expected: success.

- [ ] **Step 8: Commit**

```bash
git add -A
git commit -m "Add typed content collections for work, writing and pages"
```

---

### Task 4: Home page

The thesis and the work index, including the measured-value column that is the site's signature element.

**Files:**
- Modify: `src/pages/index.astro` (full rewrite of the Task 2 placeholder)
- Create: `src/components/WorkIndex.astro`
- Create: `src/components/SiteFooter.astro`
- Modify: `src/styles/base.css` (append the index and footer styles)

**Interfaces:**
- Consumes: `Base.astro` from Task 2; the `work` and `pages` collections from Task 3.
- Produces: `WorkIndex.astro`, taking no props, reading `getCollection('work')` itself and rendering rows sorted by `order`.

- [ ] **Step 1: Append the index styles to `src/styles/base.css`**

```css
.thesis { font-size: clamp(1.125rem, 2.6vw, 1.375rem); line-height: 1.5; margin-top: 1.75rem; }
.thesis p + p { margin-top: 0.9em; }
.thesis strong { font-weight: 400; box-shadow: inset 0 -0.5em 0 var(--signal-wash); }

.work { margin-top: 3.5rem; border-top: 1px solid var(--rule); }
.work-row {
  display: grid;
  grid-template-columns: 2rem 1fr auto;
  gap: 0.5rem 1rem;
  align-items: baseline;
  padding: 0.95rem 0;
  border-bottom: 1px solid var(--rule);
}
.work-num { font-family: var(--mono); font-size: 0.68rem; color: var(--ink-faint); }
.work-title { font-family: var(--display); font-size: 1rem; font-weight: 500; letter-spacing: -0.012em; }
.work-title a { color: var(--ink); text-decoration: none; }
.work-title a:hover { color: var(--signal); text-decoration: underline; }
.work-decision { display: block; font-size: 0.95rem; color: var(--ink-muted); margin-top: 0.2rem; }
.work-measure { font-family: var(--mono); font-size: 0.7rem; color: var(--signal); white-space: nowrap; font-variant-numeric: tabular-nums; }

.site-footer {
  margin-top: 3.5rem;
  padding-top: 1rem;
  border-top: 1px solid var(--rule);
  display: flex;
  flex-wrap: wrap;
  gap: 1.4rem;
  font-family: var(--mono);
  font-size: 0.72rem;
  letter-spacing: 0.04em;
}

@media (max-width: 34rem) {
  .work-row { grid-template-columns: 1.5rem 1fr; }
  .work-measure { grid-column: 2; }
}
```

- [ ] **Step 2: Create `src/components/WorkIndex.astro`**

```astro
---
import { getCollection } from 'astro:content';
const entries = (await getCollection('work')).sort((a, b) => a.data.order - b.data.order);
---
<nav class="work" aria-label="Selected work">
  {entries.map((e) => (
    <div class="work-row">
      <span class="work-num" aria-hidden="true">{String(e.data.order).padStart(2, '0')}</span>
      <span>
        <span class="work-title"><a href={`/work/${e.id}/`}>{e.data.title}</a></span>
        <span class="work-decision">{e.data.decision}</span>
      </span>
      <span class="work-measure">{e.data.measure}</span>
    </div>
  ))}
</nav>
```

- [ ] **Step 3: Create `src/components/SiteFooter.astro`**

```astro
---
const links = [
  { href: 'mailto:sid@khanooja.com', label: 'Email' },
  { href: 'https://www.linkedin.com/in/khsidd/', label: 'LinkedIn' },
  { href: 'https://github.com/sidrocks123', label: 'GitHub' },
  { href: '/about/', label: 'About' },
  { href: '/writing/', label: 'Writing' },
];
---
<footer class="site-footer">
  {links.map((l) => <a href={l.href}>{l.label}</a>)}
</footer>
```

- [ ] **Step 4: Rewrite `src/pages/index.astro`**

```astro
---
import { getEntry, render } from 'astro:content';
import Base from '../layouts/Base.astro';
import WorkIndex from '../components/WorkIndex.astro';
import SiteFooter from '../components/SiteFooter.astro';

const home = await getEntry('pages', 'home');
const { Content } = await render(home);
---
<Base title={home.data.title} description={home.data.description}>
  <div class="eyebrow"><span>Siddhartha Khanooja</span><span>Mumbai</span></div>
  <h1>I build AI products<br />for capital markets.</h1>
  <div class="thesis"><Content /></div>
  <WorkIndex />
  <SiteFooter />
</Base>
```

- [ ] **Step 5: Build and verify the row renders**

Run: `npm run build && grep -o 'class="work-row"' dist/index.html | wc -l`
Expected: `1` at this point (only the agentic trading stub exists). The remaining three arrive in Tasks 5 and 6.

- [ ] **Step 6: Verify the measured-value column is present**

Run: `grep -o "p95 4.3s to 1.8s" dist/index.html`
Expected: the string prints once.

- [ ] **Step 7: Commit**

```bash
git add -A
git commit -m "Build the home page thesis and work index"
```

---

### Task 5: Case study layout and the agentic trading page

The strongest case study, written first so the page shape is validated before the other three are written against it.

**Files:**
- Create: `src/layouts/Work.astro`
- Create: `src/pages/work/[...slug].astro`
- Modify: `src/content/work/agentic-trading.md` (replace the stub body)
- Modify: `src/styles/base.css` (append prose styles)

**Interfaces:**
- Consumes: `Base.astro` (Task 2), the `work` collection (Task 3), `SiteFooter.astro` (Task 4).
- Produces: `Work.astro`, accepting props `{ entry }` where `entry` is a `work` collection entry, and rendering the entry body through a `<slot />`.

**Source facts for this page** (all cleared, see Global Constraints):

- StratX is Motilal Oswal's in-house algorithmic F&O trading platform: a marketplace of exchange-approved back-tested strategies plus no-code and Python strategy builders. Define once, at first mention.
- Sid was AI product lead. A 3,400-participant survey set scope and build order.
- Shipped 0-to-1 in 5.5 weeks against a 24-week conventional estimate, using test-driven development with AI.
- Covers 34 multi-leg strategies, limit and market orders, take-profit, stop-loss, trailing stop-loss, plus read and square-off tooling, across 15 existing StratX APIs.
- The decision: a wrong leg in a live exchange order is unrecoverable, so intent parsing runs on deterministic NLP, schema validation and slot filling rather than on the model.
- Result of that decision: removed the frontier-model dependency, p95 latency 4.3s to 1.8s, input token cost down 62%.
- Intent classification 95% single-turn, 83% multi-turn, developed from 15 prompt variants per capability.
- Per-user retrieval on MongoDB and Redis. AWS Bedrock (Nova Pro) first, then GCP Vertex (Gemini 2.5 Flash). Native-audio voice in Hindi, English and Hinglish.
- Do not mention the pilot, its date, or its size.

- [ ] **Step 1: Append prose styles to `src/styles/base.css`**

```css
.work-header { margin-bottom: 2.5rem; }
.work-header h1 { font-size: clamp(1.75rem, 5vw, 2.5rem); }
.work-summary { font-size: 1.15rem; color: var(--ink-muted); margin-top: 0.9rem; }
.prose h2 { font-size: 1.1rem; letter-spacing: -0.01em; }
.prose ul { margin: 1.15em 0; padding-left: 1.15rem; max-width: var(--measure); }
.prose li + li { margin-top: 0.4em; }
.back { font-family: var(--mono); font-size: 0.72rem; letter-spacing: 0.04em; display: inline-block; margin-bottom: 2rem; }
```

- [ ] **Step 2: Create `src/layouts/Work.astro`**

```astro
---
import Base from './Base.astro';
import SiteFooter from '../components/SiteFooter.astro';

const { entry } = Astro.props;
---
<Base title={`${entry.data.title} - Siddhartha Khanooja`} description={entry.data.summary}>
  <a class="back" href="/">Siddhartha Khanooja</a>
  <header class="work-header">
    <h1>{entry.data.title}</h1>
    <p class="work-summary">{entry.data.summary}</p>
  </header>
  <div class="prose"><slot /></div>
  <SiteFooter />
</Base>
```

- [ ] **Step 3: Create `src/pages/work/[...slug].astro`**

```astro
---
import { getCollection, render } from 'astro:content';
import Work from '../../layouts/Work.astro';

export async function getStaticPaths() {
  const entries = await getCollection('work');
  return entries.map((entry) => ({ params: { slug: entry.id }, props: { entry } }));
}

const { entry } = Astro.props;
const { Content } = await render(entry);
---
<Work entry={entry}><Content /></Work>
```

- [ ] **Step 4: Write the case study body**

Replace the body of `src/content/work/agentic-trading.md`, keeping its frontmatter. Follow the four-part structure from spec section 6: the system and the gate it left in place, the constraint, the call, what it changed. Target 500 to 800 words. Use only the source facts listed above. Section three is the payload; give it the most room.

- [ ] **Step 5: Verify the prose guard passes on real prose**

Run: `npm run check:prose`
Expected: `check-prose: N files clean`. If it fails, replace the flagged dash with a plain hyphen or restructure the sentence.

- [ ] **Step 6: Build and verify the route renders**

Run: `npm run build && test -f dist/work/agentic-trading/index.html && echo "route: OK"`
Expected: `route: OK`.

- [ ] **Step 7: Verify no forbidden figure leaked into the output**

Run: `grep -riE "760|2,200|5,000-user|10,000-user|14\.5M|pre-production|250 Cr" dist/ && echo "LEAK" || echo "clean: OK"`
Expected: `clean: OK`.

- [ ] **Step 8: Commit**

```bash
git add -A
git commit -m "Add case study layout and the agentic trading page"
```

---

### Task 6: The remaining three case studies

**Files:**
- Create: `src/content/work/night-owl.md`
- Create: `src/content/work/mcp.md`
- Create: `src/content/work/apple-card.md`

**Interfaces:**
- Consumes: the `work` schema (Task 3) and the page shape validated in Task 5.
- Produces: three more `work` entries, taking `order` 2, 3 and 4.

**Source facts, Night Owl** (`order: 2`, `measure: co-pilot`, `decision: What a fund manager needs that a retail trader does not.`):

- Sid joined a colleague's initiative and led it as techno-functional lead. Do not write that he started it.
- An AI co-pilot extending StratX to internal fund managers running HNI and UHNI mandates, taking the platform upmarket from retail.
- Displaces the separate third-party tool those managers used to track strategy performance.
- Two-tier design: Gemini 2.5 Flash answers on demand, Gemini 2.5 Pro runs scheduled end-of-day, end-of-week, end-of-month and end-of-quarter reviews of both strategy performance and platform health.
- Architecture through to AWS deployment.
- Do not mention AUM, manager counts, the analyst reduction, the win-rate lift, or hours saved.

**Source facts, Motilal Oswal MCP** (`order: 3`, `measure: MCP server`, `decision: Designing a tool schema when the caller is a language model.`):

- Techno-functional lead. A Model Context Protocol server exposing StratX to any LLM client, so retail investors trade, build and square off strategies from Claude or ChatGPT directly.
- Sid ran benchmarking, tool and schema design, and legal, audit and compliance scoping.
- React front end, Python back end, on AWS.
- Do not mention the pilot size or the extrapolated hours saved.

**Source facts, Apple Card decisioning** (`order: 4`, `measure: Goldman Sachs`, `decision: A Risk Committee policy change, shipped in under 48 hours.`):

- Associate at Goldman Sachs, December 2022 to March 2024.
- Implemented the credit and fraud strategies that decided every Apple Card application, as final owner of the production decision layer. Projected $65M over 10 years. The word "projected" is mandatory.
- Deployed fraud and delinquency ML models into that decision layer via SageMaker, with an offline Python fallback. Credit loss down 15%, worth $25M over 5 years.
- Delivered the APR band redesign agreed with Apple and Goldman managing directors, $5M net over 3 years.
- Built the pre-order credit strategy for Apple New Product Days, $5M annually.
- Turned round a Risk-Committee-directed policy change in under 48 hours. The Risk Committee reports to the Board.
- This page carries the other half of the site's thesis, so its closing section should connect the accountability of a credit decision to the accountability of a trade.

- [ ] **Step 1: Write `src/content/work/night-owl.md`**

Frontmatter fields exactly as listed above, then a body following the Task 5 four-part structure, 500 to 800 words, using only the Night Owl source facts.

- [ ] **Step 2: Write `src/content/work/mcp.md`**

Same structure, using only the MCP source facts.

- [ ] **Step 3: Write `src/content/work/apple-card.md`**

Same structure, using only the Apple Card source facts.

- [ ] **Step 4: Run the prose guard**

Run: `npm run check:prose`
Expected: clean. Fix any flagged dash before continuing.

- [ ] **Step 5: Build and verify all four rows and routes**

Run: `npm run build && grep -o 'class="work-row"' dist/index.html | wc -l`
Expected: `4`.

Run: `for s in agentic-trading night-owl mcp apple-card; do test -f "dist/work/$s/index.html" && echo "$s OK" || echo "$s MISSING"; done`
Expected: four `OK` lines.

- [ ] **Step 6: Re-run the leak check across the full site**

Run: `grep -riE "760|2,200|5,000-user|10,000-user|14\.5M|pre-production|250 Cr|200 hours" dist/ && echo "LEAK" || echo "clean: OK"`
Expected: `clean: OK`.

- [ ] **Step 7: Verify attribution language did not drift**

Run: `grep -riE "spearhead|owned the strategy|drove the strategy" dist/ && echo "OVERCLAIM" || echo "OK"`
Run: `grep -rn "Managing Director" dist/ && echo "SHOULD BE LOWERCASE" || echo "OK"`

The capitalisation check must be case-sensitive. A case-insensitive grep matches the correct lowercase form too and reports a false positive.
Expected: `attribution: OK`.

- [ ] **Step 8: Commit**

```bash
git add -A
git commit -m "Add Night Owl, MCP and Apple Card case studies"
```

---

### Task 7: Writing section

**Files:**
- Create: `src/pages/writing/index.astro`
- Create: `src/pages/writing/[...slug].astro`
- Create: `src/layouts/Post.astro`
- Create: `src/content/writing/2021-07-music-tastes.md`
- Create: `src/content/writing/2022-03-boredom.md`
- Modify: `src/styles/base.css` (append post list styles)

**Interfaces:**
- Consumes: `Base.astro` (Task 2), the `writing` collection (Task 3), `SiteFooter.astro` (Task 4).
- Produces: `Post.astro`, accepting props `{ entry }` where `entry` is a `writing` collection entry.

**Content dependency.** The two post bodies are not held anywhere locally. Retrieve them from the public Substack posts at `https://heattolight.substack.com/archive`, preserving Sid's original wording. **Do not rewrite or modernise them.** If the fetch returns truncated or paywalled content, stop and ask Sid to paste the text rather than reconstructing it. Original dates are July 2021 and March 2022 and must be preserved exactly; the section is honestly dated per spec section 7.

- [ ] **Step 1: Append post list styles to `src/styles/base.css`**

```css
.post-list { margin-top: 2.5rem; border-top: 1px solid var(--rule); }
.post-row { display: grid; grid-template-columns: 1fr auto; gap: 0.4rem 1rem; align-items: baseline; padding: 0.95rem 0; border-bottom: 1px solid var(--rule); }
.post-row .t { font-family: var(--display); font-size: 1rem; font-weight: 500; }
.post-row .t a { color: var(--ink); text-decoration: none; }
.post-row .t a:hover { color: var(--signal); text-decoration: underline; }
.post-row .s { display: block; font-size: 0.95rem; color: var(--ink-muted); margin-top: 0.2rem; }
.post-row time { font-family: var(--mono); font-size: 0.7rem; color: var(--ink-muted); white-space: nowrap; }
.post-meta { font-family: var(--mono); font-size: 0.72rem; color: var(--ink-muted); margin-top: 0.6rem; }
@media (max-width: 34rem) { .post-row { grid-template-columns: 1fr; } }
```

- [ ] **Step 2: Retrieve the two post bodies**

Fetch both posts from the Substack archive. Preserve wording exactly. Convert to markdown.

- [ ] **Step 3: Create `src/content/writing/2021-07-music-tastes.md`**

```markdown
---
title: Music tastes, my past and present
date: 2021-07-10
summary: On how a taste in music changes, and what that says about the person holding it.
---

(Original body, preserved verbatim.)
```

Adjust `summary` to match the actual post once its text is in hand.

- [ ] **Step 4: Create `src/content/writing/2022-03-boredom.md`**

```markdown
---
title: Boredom and the art of consumption
date: 2022-03-05
summary: What boredom is for, and what we lose by filling it.
---

(Original body, preserved verbatim.)
```

- [ ] **Step 5: Create `src/layouts/Post.astro`**

```astro
---
import Base from './Base.astro';
import SiteFooter from '../components/SiteFooter.astro';

const { entry } = Astro.props;
const stamp = entry.data.date.toISOString().slice(0, 10);
const shown = entry.data.date.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });
---
<Base title={`${entry.data.title} - Heat to Light`} description={entry.data.summary}>
  <a class="back" href="/writing/">Heat to Light</a>
  <header class="work-header">
    <h1>{entry.data.title}</h1>
    <p class="post-meta"><time datetime={stamp}>{shown}</time></p>
  </header>
  <div class="prose"><slot /></div>
  <SiteFooter />
</Base>
```

- [ ] **Step 6: Create `src/pages/writing/[...slug].astro`**

```astro
---
import { getCollection, render } from 'astro:content';
import Post from '../../layouts/Post.astro';

export async function getStaticPaths() {
  const entries = await getCollection('writing');
  return entries.map((entry) => ({ params: { slug: entry.id }, props: { entry } }));
}

const { entry } = Astro.props;
const { Content } = await render(entry);
---
<Post entry={entry}><Content /></Post>
```

- [ ] **Step 7: Create `src/pages/writing/index.astro`**

```astro
---
import { getCollection } from 'astro:content';
import Base from '../../layouts/Base.astro';
import SiteFooter from '../../components/SiteFooter.astro';

const posts = (await getCollection('writing'))
  .sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
---
<Base title="Heat to Light" description="Occasional writing by Siddhartha Khanooja.">
  <a class="back" href="/">Siddhartha Khanooja</a>
  <header class="work-header">
    <h1>Heat to Light</h1>
    <p class="work-summary">Opinions with depth, not anger.</p>
  </header>
  <div class="post-list">
    {posts.map((p) => (
      <div class="post-row">
        <span>
          <span class="t"><a href={`/writing/${p.id}/`}>{p.data.title}</a></span>
          <span class="s">{p.data.summary}</span>
        </span>
        <time datetime={p.data.date.toISOString().slice(0, 10)}>
          {p.data.date.toLocaleDateString('en-GB', { month: 'short', year: 'numeric' })}
        </time>
      </div>
    ))}
  </div>
  <SiteFooter />
</Base>
```

- [ ] **Step 8: Build and verify**

Run: `npm run build && grep -o 'class="post-row"' dist/writing/index.html | wc -l`
Expected: `2`.

Run: `grep -oE "Jul 2021|Mar 2022" dist/writing/index.html`
Expected: both strings print. Dates are shown, not hidden.

- [ ] **Step 9: Commit**

```bash
git add -A
git commit -m "Add Heat to Light writing section with the two ported posts"
```

---

### Task 8: About page

**Files:**
- Create: `src/content/pages/about.md`
- Create: `src/pages/about.astro`

**Interfaces:**
- Consumes: `Base.astro` (Task 2), the `pages` collection (Task 3), `SiteFooter.astro` (Task 4).
- Produces: nothing later tasks depend on.

**Source facts.** Seven years total (31 + 36 + 17 months); six across Goldman Sachs and HSBC. Motilal Oswal, Senior Manager, April 2025 to present, Mumbai. Goldman Sachs, Associate December 2022 to March 2024 and Senior Analyst March 2021 to December 2022, Bengaluru. HSBC, Software Engineer July 2018 to February 2021, Hyderabad. MBA (PGPX), IIM Ahmedabad, 2024 to 2025. B.E. Computer Engineering, Thapar, 2014 to 2018. Certifications: CSPO (Scrum Alliance), SAFe 6.0 Agilist. National Finalist, AI-Infinity Hackathon 2025. Recognised by Goldman's Risk Committee for a $5M fraud policy overhaul. HSBC CodeGrind semi-finalist two years running. Lead vocalist of the IIMA band, first place national Inter-IIM; trained Hindustani classical singer who represented his state at All India Radio.

Per spec section 10, this page does **not** offer CV downloads. That decision is still open and is deliberately out of scope.

- [ ] **Step 1: Write `src/content/pages/about.md`**

```markdown
---
title: About
description: Seven years building financial products with technology, across HSBC, Goldman Sachs and Motilal Oswal.
---

(Body: first person, matching the LinkedIn About voice. Cover the arc across the
three employers, the education, the certifications and the recognitions, and
close with the singing. Use the reusable phrases: "deliberate generalist", "I
write the PRD, argue the architecture, ship the code, and sit in the compliance
review", "I do my best work next to capable people who do not need managing".
400 to 600 words.)
```

- [ ] **Step 2: Create `src/pages/about.astro`**

```astro
---
import { getEntry, render } from 'astro:content';
import Base from '../layouts/Base.astro';
import SiteFooter from '../components/SiteFooter.astro';

const about = await getEntry('pages', 'about');
const { Content } = await render(about);
---
<Base title="About - Siddhartha Khanooja" description={about.data.description}>
  <a class="back" href="/">Siddhartha Khanooja</a>
  <header class="work-header"><h1>About</h1></header>
  <div class="prose"><Content /></div>
  <SiteFooter />
</Base>
```

- [ ] **Step 3: Run the prose guard and build**

Run: `npm run build && test -f dist/about/index.html && echo "about: OK"`
Expected: `about: OK`.

- [ ] **Step 4: Commit**

```bash
git add -A
git commit -m "Add the about page"
```

---

### Task 9: Deploy, sitemap and final verification

**Files:**
- Create: `public/robots.txt`
- Create: `public/favicon.svg`
- Modify: `astro.config.mjs` (add the sitemap integration)
- Create: `README.md`

**Interfaces:**
- Consumes: everything.
- Produces: a deployable `dist/`.

- [ ] **Step 1: Add the sitemap integration**

```bash
npx astro add sitemap --yes
```

Confirm `astro.config.mjs` now imports `@astrojs/sitemap` and lists it in `integrations`.

- [ ] **Step 2: Create `public/robots.txt`**

```
User-agent: *
Allow: /

Sitemap: https://khanooja.com/sitemap-index.xml
```

Note: `garden.khanooja.com` is a separate hostname behind Cloudflare Access and is not referenced here or anywhere else on the site, per spec section 9.

- [ ] **Step 3: Create `public/favicon.svg`**

A single glyph in the signal colour on the paper ground, matching the Instrument system.

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">
  <rect width="32" height="32" fill="#E7EAED"/>
  <path d="M7 23V9h3.4l5.1 8.6L20.6 9H24v14h-3V14.6l-4.3 7.2h-1.4L11 14.6V23z" fill="#0E5C55"/>
</svg>
```

Reference it by adding `<link rel="icon" href="/favicon.svg" type="image/svg+xml" />` to the `<head>` in `src/layouts/Base.astro`.

- [ ] **Step 4: Write `README.md`**

Cover: what the site is, the spec path, `npm run dev` / `npm run build` / `npm test`, the rule that all prose lives in `src/content/` and why, the prose guard and why it exists, the confidentiality gate with a pointer to spec section 2, and the Cloudflare Pages settings from Step 6.

- [ ] **Step 5: Full verification pass**

```bash
npm test
npm run build
```
Expected: all tests pass, `check-prose` reports clean, build succeeds.

```bash
grep -riE "fonts\.(googleapis|gstatic)\.com|cdnjs|jsdelivr|unpkg|google-analytics" dist/ && echo "EXTERNAL REQUEST" || echo "self-contained: OK"
grep -riE "760|2,200|5,000-user|10,000-user|14\.5M|pre-production|250 Cr|200 hours" dist/ && echo "LEAK" || echo "confidentiality: OK"
grep -rl "garden.khanooja.com" dist/ && echo "GARDEN LINKED" || echo "garden unlinked: OK"
```
Expected: `self-contained: OK`, `confidentiality: OK`, `garden unlinked: OK`.

```bash
ls dist/ dist/work/ dist/writing/
```
Expected: `index.html`, `about/`, `work/`, `writing/`, `robots.txt`, `favicon.svg`, `sitemap-index.xml`; four directories under `work/`; two plus `index.html` under `writing/`.

- [ ] **Step 6: Verify the accessibility floor from spec section 8**

Confirm each of these by inspection, and fix anything that fails before shipping:

1. **Contrast.** Compute the WCAG ratio of `--ink-muted` (#4E5A63) on `--paper` (#E7EAED). Expected: at or above 4.5:1, the AA threshold for body text. Also confirm `--signal` (#0E5C55) on `--paper` clears 4.5:1, since it carries link text and the measured-value column.
2. **`--ink-faint` is never load-bearing.** Run `grep -rn "ink-faint" src/styles/base.css` and confirm its only consumer is `.work-num`, which is `aria-hidden="true"` in `WorkIndex.astro`.
3. **Responsive to 320px.** Run `npm run dev`, set the browser viewport to 320px wide, and confirm no horizontal page scroll on the home page, a case study and the writing index.
4. **Keyboard focus.** Tab through the home page and confirm every link shows the `:focus-visible` outline, including the footer links and the work row titles.
5. **Zero client JavaScript.** Run `grep -rc "<script" dist/index.html`. Expected: `0`.

- [ ] **Step 7: Verify the old business card is fully gone**

Run: `grep -riE "PRODUCT.*FINANCE.*AI|#F8F7F4|#2C5F8A" dist/ src/ && echo "STALE" || echo "old site removed: OK"`
Expected: `old site removed: OK`.

- [ ] **Step 8: Update Cloudflare Pages build settings**

The project currently deploys a static root with no build step. In the Cloudflare dashboard, under the Pages project for `khanooja-site`, set:

- Framework preset: Astro
- Build command: `npm run build`
- Build output directory: `dist`
- Node version: 22 or later

This requires Sid's access to the Cloudflare dashboard. Ask him to make the change, or to confirm it is already correct, before pushing.

- [ ] **Step 9: Commit and push**

```bash
git add -A
git commit -m "Add sitemap, favicon, robots and build documentation"
git push origin master
```

- [ ] **Step 10: Verify the deployed site**

After the Cloudflare build completes:

```bash
curl -s -o /dev/null -w "%{http_code}\n" https://khanooja.com/
curl -s -o /dev/null -w "%{http_code}\n" https://khanooja.com/work/agentic-trading/
curl -s -o /dev/null -w "%{http_code}\n" https://khanooja.com/writing/
```
Expected: `200` three times.

---

## Post-implementation

Out of scope here, recorded in spec section 10: whether `/about` offers CV downloads, rebuilding the six CVs to print `khanooja.com` explicitly, the GitHub pinned-repository cleanup and Substack link repoint, and adding the site to the LinkedIn Featured section.
