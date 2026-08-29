# khanooja.com: design spec

Written 2026-08-29. Supersedes nothing; this is the first spec for the site.

Companion documents, both required reading before editing content here:

- `C:\Users\siddh\Documents\Career\LinkedIn-Handoff.md` - the fact bank, the
  attribution rules, the style rules, and the confidentiality gate
- `C:\Users\siddh\Documents\Career\LinkedIn-About-2026-08-29.md` - the live
  About text, which the home page thesis is derived from
- `C:\Users\siddh\Documents\Career\resume-build\README.md` - the CV build, whose
  dash guard is ported here

## 1. What this site is for

Sid is interviewing quietly. `sid@khanooja.com` appears on every CV he has sent,
so the domain is already reachable from every application: someone curious types
`khanooja.com` and arrives. Today they find a business card.

The site therefore serves two audiences at once without addressing either
directly:

1. A recruiter or hiring manager who followed the email domain or a search, and
   is deciding in under a minute whether this person is worth a conversation.
2. Anyone who searches his name, including colleagues and his current employer,
   who should find a considered professional presence and no evidence of a job
   hunt.

Nothing on the site says "open to opportunities". The work carries that signal
to whoever is reading for it, and reads as ordinary professional presence to
everyone else.

### The positioning move

His LinkedIn About found the real through-line and the format buried it in the
fourth paragraph:

> Credit and trading turn out to be the same problem. A system decides, a person
> is accountable, and a wrong output is expensive and usually unrecoverable.

That sentence is what makes seven years across HSBC, Goldman Sachs and Motilal
Oswal read as one career with a thesis rather than three consecutive jobs. A CV
cannot lead with it because CVs lead with credentials. LinkedIn's layout pushed
it down. **This site opens with it, and everything else on the site is evidence
for it.** That is the single structural advantage the site has over every other
surface he controls, and it is the reason the site is worth a visitor's time.

## 2. Confidentiality gate

A public site is more exposed than LinkedIn: no login wall, indexed by search
engines, permanent, and trivially found by Motilal Oswal colleagues and
compliance. Section 0 of the handoff applies here at least as strictly.

**Never published on this site:**

- Night Owl AUM (Rs 760 Cr) and the Rs 2,200 Cr roadmap target
- Projected 15% reduction in core PMS analysts, and the 210-analyst function size
- The 5,000-user agentic trading pilot and its September 2026 date
- The 10,000-user MCP pilot
- Rs 250 Cr of client funds on Trade Guide Signal
- The 14.5M StratX client base and the 40M+ firm client base
- That Night Owl and agentic trading are pre-production
- Retention (+25%) and acquisition (+23%) lifts on Trade Guide Signal

**Cleared by precedent** (already public on the live LinkedIn profile, so
publishing them here adds no exposure):

- 5.5 weeks against a 24-week estimate
- p95 latency 4.3s to 1.8s
- 34 multi-leg strategies, 15 StratX APIs, the 3,400-participant survey
- The Gemini 2.5 Flash / 2.5 Pro two-tier design
- Every Goldman Sachs and HSBC dollar figure
- The deterministic NLP, schema validation and slot filling decision

**Requires Sid's explicit clearance before use** (not on LinkedIn, and not on
the section 0 list, so neither cleared nor forbidden):

- 62% input token cost reduction
- 95% single-turn / 83% multi-turn intent classification accuracy
- ~200 hours per month saved per fund manager

Until cleared, these are omitted. Status: **open, see section 10.**

### Soft-foundation numbers

Per the handoff, these are projections or thin samples and must never be
hardened. If used at all, the hedge stays attached: the 2.7-point win-rate lift
(one month of production data), ~3,000 hours saved on MCP (extrapolated), and
$65M over 10 years (always "projected").

## 3. Attribution rules

Carried verbatim from the handoff, because overclaiming is the most commonly
caught resume lie and prose invites it more than bullets do:

- Apple Card: he **implemented** the credit and fraud strategies as **final
  owner of the production decision layer**. He did not own the strategy.
- APR redesign: he **delivered** the redesign that Apple and Goldman managing
  directors agreed.
- US deposits: he was **sole implementation point of contact** for fraud and
  compliance.
- Night Owl: he **joined a colleague's initiative** and led it as
  techno-functional lead. Not his initiative.
- "managing directors" stays lowercase.

## 4. Information architecture

```
/                       Home. The thesis, and the evidence index.
/work/agentic-trading   Case study
/work/night-owl         Case study
/work/mcp               Case study
/work/apple-card        Case study
/about                  Full background, education, contact
/writing                Heat to Light index
/writing/<slug>         Posts
```

Seven static routes at launch plus one dynamic post route. No contact page (the
email is a link), no skills page (LinkedIn is the keyword surface), no tags, no
archive pagination.

### Why four case studies

Three would place all the work at Motilal Oswal, making the site a record of his
current job. Apple Card is the other half of the sentence the site opens with,
so it is what makes the thesis provable rather than asserted. It also puts his
strongest brand name in the first screenful.

## 5. Home page

Four blocks, in order.

**Name and eyebrow.** Name set in the display face, with a monospace eyebrow
rule above carrying name and location, echoing the header of a datasheet.

**The thesis**, replacing the current `PRODUCT × FINANCE × AI` tagline. Three
nouns anyone in fintech could claim, doing the same job his old LinkedIn
headline did: category, not thesis. Replacement copy, assembled from lines
already public on LinkedIn:

> I build AI products for capital markets. At Goldman Sachs I implemented the
> credit and fraud rules that decided every Apple Card application. Now I build
> the AI that sits between an investor and a trade. Both are the same problem: a
> system decides, a person is accountable, and a wrong output cannot be taken
> back.

**Selected work.** Four rows. Each row is a numbered index, a title, one line
naming the *decision* rather than the outcome, and a right-aligned monospace
measured value. The hook is the problem, because the goal is a click:

| # | Title | Decision line | Measure |
|---|---|---|---|
| 01 | Agentic trading on StratX | Why the intent parser deliberately does not use the model. | p95 4.3s to 1.8s |
| 02 | Night Owl | What a fund manager needs that a retail trader does not. | co-pilot |
| 03 | Motilal Oswal MCP | Designing a tool schema when the caller is a language model. | MCP server |
| 04 | Apple Card decisioning | A Risk Committee policy change, shipped in under 48 hours. | Goldman Sachs |

**Footer.** Email, LinkedIn, GitHub, About, Writing. Same restraint as the
current page.

## 6. Case study pages

One structure, four pages, 500 to 800 words each.

1. **The system, and the gate it left in place.** What existed, and what it
   still required a human to be good at.
2. **The constraint.** The thing that made the obvious approach wrong.
3. **The call.** What he decided, what it traded off, how he knew.
4. **What it changed.** Filtered per section 2.

Section 3 is the payload and the reason the site exists. Sections 1, 2 and 4
exist to make section 3 legible. A case study that cannot fill section 3 with a
real decision should not be a case study.

StratX is defined at first mention on each page that names it, once, per handoff
rule 6. A visitor may arrive on any page from search.

## 7. Writing: Heat to Light

Inherits the name and tagline from the dormant Substack, both of which are his
and both of which are good: *"Opinions with depth, not anger."*

Seeded with the two existing posts, carried over at their true original dates:

- *Music tastes, my past and present* - July 2021
- *Boredom and the art of consumption* - March 2022

**Honest dating.** Posts display their date and the index does not conceal that
the most recent is 2022. A section that implies recent activity is worse than
one visibly dormant, because the first gets caught.

**Separated from the work.** Essays on boredom and music sit alongside case
studies on trading infrastructure without either needing to explain itself, so
long as the navigation keeps them apart. Writing gets a nav link, never hero
placement.

**Substack disposition.** Leave the account live but stop publishing to it;
deleting breaks inbound links outside his control. Repoint the Substack link on
his GitHub profile to `khanooja.com/writing`.

## 8. Visual system: Direction A, "Instrument"

Chosen from three directions on 2026-08-29.

### What it is not

The current site is `#F8F7F4` with a Georgia display and a single accent. The
`frontend-design` skill names that combination as the first of three looks
AI-generated design currently defaults to. For a site whose argument is *I build
things deliberately*, a visual identity a reader has already seen on twenty
other pages undercuts the argument before they read a word. None of the three
directions offered reused it.

### The concept

A precision measuring device. A datasheet, not a brochure. Cool grey paper
rather than cream, a tight grotesque for the name, a reading serif for prose,
and monospace carrying every figure and label so that numbers align in columns.

### Signature element

**The measured-value column.** Every claim on the site carries its figure in a
right-aligned monospace column, aligned across rows, the way a datasheet aligns
specifications. It is the one memorable device, it encodes something true (this
is a site about numbers someone is accountable for), and everything around it
stays quiet. Per the skill's restraint rule, boldness is spent here and nowhere
else.

### Why direction B's payoff motif is not folded in

Direction B built on the option payoff diagram, the piecewise-linear shape
native to F&O trading. It is the more distinctive idea and it was seriously
considered. It stays out for two reasons. First, the skill is explicit that
structural devices must encode something true rather than decorate, and the
motif only holds if every page has a real shape to draw; an Apple Card page
does not. Second, spending boldness in one place is the rule, and this design
already has a signature. Recorded here so the decision is not silently
relitigated later.

### Tokens

```css
:root {
  color-scheme: light;

  --paper:        #E7EAED;  /* page ground */
  --paper-raised: #F2F4F6;  /* pull quotes, code blocks */
  --ink:          #12171B;  /* body and headings */
  --ink-muted:    #4E5A63;  /* secondary prose, meets AA on --paper */
  --ink-faint:    #7B8791;  /* ornament only, never load-bearing text */
  --rule:         #C0C8CE;  /* hairlines */
  --signal:       #0E5C55;  /* measured values, links */
  --signal-wash:  #B7E0DA;  /* inline emphasis underlay */
}
```

Contrast: `--ink-muted` on `--paper` clears WCAG AA for body text.
`--ink-faint` does not, so it is restricted to decorative row numbering, which
is marked `aria-hidden` and carries no information the reader needs.

### Type

| Role | Face | Usage |
|---|---|---|
| Display | Archivo 600 | Name, page titles, row titles. Tracking -0.028em |
| Body | Newsreader 300/400 | All prose |
| Utility | IBM Plex Mono 400/500 | Eyebrows, labels, dates, every figure. Uppercase labels track 0.17em |

Self-hosted as subset woff2 via `@fontsource`. No third-party font requests: the
site should not leak its visitors to Google, and a craft argument should not
depend on someone else's CDN.

### Quality floor

Responsive to 320px. Visible keyboard focus on every interactive element.
`prefers-reduced-motion` respected. No layout shift on font load. Wide content
scrolls inside its own container rather than the page body.

## 9. Technical design

### Structure

```
khanooja-site/
  src/
    content/
      work/         agentic-trading.md, night-owl.md, mcp.md, apple-card.md
      writing/      2021-07-music-tastes.md, 2022-03-boredom.md
      pages/        home.md, about.md   (all standing page prose)
      config.ts     collection schemas
    layouts/        Base.astro, Work.astro, Post.astro
    pages/          index.astro, about.astro, work/[...slug].astro,
                    writing/index.astro, writing/[...slug].astro
    styles/         tokens.css, base.css
  public/           favicon, OG images
  scripts/
    check-prose.mjs
  docs/superpowers/specs/
```

Astro, chosen over hand-written HTML because the writing surface has to be real
rather than aspirational, and over a second Quartz instance because Quartz is a
wiki renderer and would make the public site look like the private garden.

### Content schemas

Typed via `src/content/config.ts`. A case study cannot build without `title`,
`summary`, `decision` (the one-line hook) and `measure` (the monospace column
value). A post cannot build without `title` and a real `date`. Schema failures
fail the build.

**All prose lives in `src/content/`, including the home page thesis, the four
work row lines, and the about page.** Templates in `src/pages/` and
`src/layouts/` hold structure only, never sentences. This keeps content editable
without touching markup, and it is what makes the prose guard below able to run
cleanly.

### The prose guard

`scripts/check-prose.mjs`, run in `npm run build` before `astro build`. Ported
from `check_dashes()` in the resume build. Fails the build on any em dash, en
dash, or double hyphen. Plain `-` only.

**Scope: `src/content/**/*.md` only.** It must not run over `.astro`, `.ts` or
`.css` files. CSS custom properties are written `--paper`, `--ink`, and every
one of them is a double hyphen; a guard pointed at all of `src/` would fail the
build on its own design tokens. Because all prose lives in `src/content/` by the
rule above, scoping the guard to markdown loses no coverage.

This is enforced rather than trusted because it is a real property of his voice,
and because the most likely way a dash gets in is a future paste from LinkedIn
or a CV.

### Deploy

Cloudflare Pages on the existing GitHub connection to `sidrocks123/khanooja-site`.
Build command `npm run build`, output directory `dist/`. Apex and www already
resolve through Cloudflare and return 200, so nothing changes at the DNS layer.
The handoff's open question 6 is resolved: the CNAME is live.

`.superpowers/`, `node_modules/`, `dist/` and `.astro/` are gitignored.

### Explicitly not building

Analytics, contact form, comments, dark mode toggle, newsletter signup, search,
tag pages. None serve a site whose job is to be read once, carefully, by one
person at a time.

### The private garden stays unlinked

`garden.khanooja.com` is a Quartz instance holding 4,133 notes imported from five
public wikis (Nikita Voloboev, lyz-code, aleen42, Xinyang YU, Simon Willison),
attributed on its index and gated behind Cloudflare Access. It is a personal
reading tool.

It must not be linked from this site. The attribution lives on the index page,
but a visitor who follows a link lands on a deep note under Sid's domain with no
attribution in view, and the Access gate makes the link read as broken. Near-zero
upside, real downside.

## 10. Open items, deliberately out of scope

These are real and worth doing. None belongs in this build.

1. **Clearance on the three borderline figures** in section 2. Blocking only for
   the agentic trading case study, which is stronger with the token cost and
   classification accuracy numbers and fine without them.
2. **Whether `/about` offers CV downloads**, and which of the six variants.
3. **Rebuilding the six CVs to print `khanooja.com` explicitly.** Currently the
   domain appears only inside the email address. Adding a standalone link breaks
   the build's "two live hyperlinks per file" invariant, so it is a deliberate
   change to that system, not a freebie.
4. **GitHub profile cleanup.** Pinned repositories are `isolvemath`,
   `operation-prediction` and `project-euler`, all 2017 student work, on a
   profile whose bio reads "Product and strategy at the intersection of AI and
   finance". Also repoint the Substack link to `khanooja.com/writing`.
5. **Adding the site to the LinkedIn Featured section** once it ships.
