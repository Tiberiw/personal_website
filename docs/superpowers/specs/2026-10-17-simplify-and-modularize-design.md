# Simplify and modularize the codebase: design spec

Date: 2026-10-17. Status: draft, awaiting approval. Nothing here has been built.

## Intent

The site is small (about 25 source files plus a 1,259-line stylesheet), but the same markup, logic and CSS patterns are already repeated across pages. This spec lists every duplication and piece of dead weight found in an audit, and says how to collapse each one into a single reusable module. The goal is the smallest codebase that renders the same site. CLAUDE.md already asks for this ("keep code minimal", "pure factories with injected dependencies").

## Goals

- Each repeated piece of markup, logic or CSS lives in exactly one place.
- Interactive logic follows the existing pattern: a pure factory in `src/scripts/*.ts` with injected dependencies, plus a unit test. Today only the email reveal does.
- Delete what nothing uses.
- Docs (CLAUDE.md) match the code again.

## Non-goals

- No visual redesign. Every change must render identically, or within a difference called out below and approved.
- No new dependencies, no framework, no backend.
- No new features. SEO meta tags, OG images and the double-`<h1>` accessibility issue are real gaps but out of scope (see "Noticed, not in scope").

## Anti-goals

- Don't merge CSS rules that merely look alike. CLAUDE.md names `.btn-secondary`, `.email-copy-btn` and `.tag-chip` as deliberately different. They stay separate (see "Keep as is").
- Don't create abstractions with a single caller.
- A change that cannot be verified (test, build, or a mobile and desktop check) doesn't ship.

## Baseline

`npm test` passes 19/19 on the current tree. Every phase below must keep it green and keep `npm run build` clean.

---

## Findings and changes

### A. Dead code and stale files (delete)

| # | Item | Evidence | Action |
|---|------|----------|--------|
| A1 | `.claude/CLAUDE_test.md` | An older, typo-ridden copy of CLAUDE.md. Its claims have drifted from the current CLAUDE.md. | Delete. |
| A2 | `public/icon-512.png` | No reference in `src/`, `public/` or `astro.config.mjs`. There is no web manifest. | Delete, unless the owner plans a manifest (open question 1). |
| A3 | `.form-input textarea, textarea.form-input` rule (`global.css:478`) | There is no `<textarea>` anywhere in the site. | Delete the rule. |
| A4 | `.hero-chips` resets `list-style/margin/padding` (`global.css:636`) | The global `ul` reset already does this. | Delete the declarations, which leaves an empty rule, so delete the rule. |
| A5 | `.hero-heading-group` | The class has no rule of its own and is only used in one descendant selector. | Replaced by the shared stack rule in C6, or kept as a hook. |

### B. Markup and component duplication

| # | Duplication | Where | Extract to |
|---|-------------|-------|-----------|
| B1 | Section header (`.section-header` + `h2.heading-lg` + optional `p.subtitle`, optional compact and scroll-anchor variants) | `About`, `Projects`, `Contact`, `blog/index`, `404` | `components/SectionHeader.astro` with props `title`, `subtitle?`, `compact?`, `id?`. `Projects` keeps its `id="projects"` anchor on the header via the `id` prop. |
| B2 | Tag list (`div.tag-list` mapping tags to pills) | `ProjectCard` (raw `<span class="tag-pill">`, no `#`), `blog/index`, `blog/[id]` | `components/TagList.astro` taking `tags`, `hash?`, `hrefFor?`. This removes the raw span in `ProjectCard`. `TagPill.astro` becomes an internal detail of `TagList` or is deleted. |
| B3 | Published-posts query, `getCollection("blog", ({data}) => !data.draft)` | `blog/index` and `blog/[id]` | `src/lib/blog.ts` exporting `getPublishedPosts()` (sorted newest first). Only the `draft` rule is repeated today. A single function makes sure future filters apply to both routes. |
| B4 | `<time datetime=…>{formatDate(…)}</time>` | `blog/index`, `blog/[id]` | `components/PostDate.astro` with props `date` and `style`. |
| B5 | Social icon links: three near-identical `<li><a target=_blank rel=noopener class=icon-link aria-label>` blocks | `Hero` | Add `SOCIAL_LINKS` (`label`, `href`, `icon`) to `consts.ts` and render it with `.map`. |
| B6 | Email reveal: markup in `Hero.astro` (button, panel, copy button) plus the wiring script | `Hero` | `components/EmailReveal.astro`. The script moves with the markup. `Hero` shrinks to layout. The factory in `scripts/email-reveal.ts` stays as is. |
| B7 | Header and footer inline in `BaseLayout.astro`, although CLAUDE.md says the mobile nav lives in `Header.astro` | `BaseLayout` | `components/Header.astro` (nav, popover, scrolled-state script) and `components/Footer.astro`. `BaseLayout` is left with `<html>`, `Head`, `Header`, `<main>`, `Footer`. |
| B8 | Page title format is built by hand in each page, with inconsistent separators: `" · "` in blog pages, `" \| "` in `404` | `blog/index`, `blog/[id]`, `404`, `Head` default | `consts.ts` gets `SITE_NAME`. `BaseLayout` builds the title: `title ? \`${title} · ${SITE_NAME}\` : SITE_NAME`. Pages pass only their own title. The 404 separator changes from `\|` to `·` (a visible tab-title change, approved in open question 2). |
| B9 | `<meta charset>` and `<meta viewport>` sit in `BaseLayout`; everything else head-related sits in `Head.astro` | `BaseLayout`, `Head` | Move both metas into `Head.astro`. |
| B10 | `SITE_NAME` literal ("Tiberiu Amarie") repeated in the brand link, footer, hero heading, portrait alt, and title default | several | Use `SITE_NAME` where it is the site name (brand, footer, titles). Leave the hero `h2` and the portrait `alt` as literals, since they are content, not config. |
| B11 | `CALENDLY_URL` is hard-coded inside the component, while every other external URL lives in `consts.ts` | `CalendlyButton` | Move it to `consts.ts`. |

### C. CSS duplication (`global.css`)

Verify each at phone width (360px and 390px), tablet (768px) and desktop (1280px) before and after.

| # | Duplication | Change |
|---|-------------|--------|
| C1 | `.heading-lg`, `.post-title` and `.not-found-title` share `line-height 1.15 / weight 700 / letter-spacing -0.025em / margin 0` and differ only in size. | Add one `.heading-md` (2.25rem, 2.75rem at ≥768px). Use it for the post title and the 404 title. Delete `.post-title` and `.not-found-title`. The 404 title grows by 0.25rem on both breakpoints (open question 3). |
| C2 | `.project-description` and `.blog-card-description` are identical (`margin 0; 0.9375rem; line-height 1.6`). `.project-outcome` shares the size. | One class, `.card-text`. `.project-grid .project-description` (line clamp) is re-pointed to it or kept as a scoped override. |
| C3 | `.site-brand` repeats `.heading-sm` (1.125rem, 600, text colour, margin 0). | Use `heading-sm` on the brand `h1`. Keep `.site-brand a:hover`. |
| C4 | Email panel transition, `200ms cubic-bezier(...)`, is written twice (base and `.is-open`), and `PANEL_TRANSITION_MS = 200` in JS must match it by hand. | Add `--panel-duration: 200ms` and `--panel-ease`. The base rule uses them. `.is-open` overrides only `transition-delay: 0s`. Add a CSS invariant test asserting that the duration in `global.css` equals `PANEL_TRANSITION_MS` (see D4). |
| C5 | `.book-call` re-implements the primary button (background, colour, hover, active, transition) as a pill, then needs `.nav-links .book-call:hover/:active` overrides to beat `.nav-links a:hover`. | Candidate: `.btn .btn-primary` plus a `.btn-pill` / `.btn-sm` modifier. This one is riskier: the specificity fight with `.nav-links a`. Do it last, and drop it if the result isn't pixel-equivalent (open question 4). |
| C6 | `display:flex; flex-direction:column; gap:X` appears about 8 times (`.hero-info`, `.hero-actions`, `.project-card`, `.project-body/.project-text`, `.project-footer`, `.blog-card`, `.post-header`, `.blog-toolbar`). | Optional: one `.stack` using `gap: var(--stack-gap, 1rem)`. Low value per use and easy to get wrong. Do only if C1–C5 land cleanly (open question 5). |
| C7 | `.blog-section { padding-top: 4rem }` and `.post { padding-top: 4rem }` are the same rule. | One modifier, for example `.section-top-tight`. |
| C8 | `.page` wrapper (`display:flex; column`) in `index.astro`, while `main` is already a flex column. | Try removing it. If the layout is identical, delete it. If margin-collapse or hero sizing shifts, keep it. |
| C9 | `.scroll-anchor` (2.5rem) and `.scroll-anchor-tight` (4rem) are two classes for one idea. The values differ because the sections around them have different padding. | After B1, `SectionHeader` owns the anchor. Fold into one rule using a `--anchor-offset` custom property so the choice is visible in one place. Check that the scroll landing position is unchanged. |
| C10 | Comment banners are misplaced: `.about-body` and `.about-link` sit under "Contact section", and `.not-found` sits in "Sections". | Move each to a banner that names it. Zero behaviour change. |

### D. Logic that should be testable but isn't

| # | Item | Change |
|---|------|--------|
| D1 | Calendly loader and click handling (about 45 lines of inline script) is untested. It covers lazy loading, retry after failure, modified-click passthrough and the blocked-script fallback. | `src/scripts/calendly-loader.ts` exports `createCalendlyLoader({ loadScript, loadStyle, open, navigate })`. Tests use fakes, in the same way as `email-reveal.test.ts`. The component script shrinks to wiring. CLAUDE.md's rule ("never load Calendly on page load") becomes an assertion in the tests. |
| D2 | Blog filter DOM logic (about 50 lines inline in `blog/index.astro`): selected-tag set, chip active/pressed state, visible count, empty state. | Extract `createBlogFilter({ items, chips, search, count, empty, initialTag })` into `scripts/blog-filter.ts`, next to `matchesPost`. Tests cover toggling, "All" clearing, the initial tag from the URL and the empty state. |
| D3 | Items pass tags to the script through `data-tags="a b"` and `split(" ")`. A tag containing a space would silently break filtering. | Serialize as JSON (`data-tags={JSON.stringify(tags)}`) or use a delimiter that tags can't contain. Add a regression test with a two-word tag. |
| D4 | The 200ms coupling in C4 and the 16:9 invariant in `project-image.test.ts` each need a CSS parser. | Pull the CSS-block parsing out of `project-image.test.ts` into a small shared helper `src/styles/css-rules.ts` (not a test file, so `npm test` doesn't pick it up). Both CSS invariant tests import it. |
| D5 | `email-reveal.test.ts` hard-codes the email address. | Import `EMAIL` from `consts.ts` so the test cannot drift from the site. |
| D6 | `format-date.ts` and `reading-time.ts` are build-time helpers, `calendly-loader.ts` and others are browser code, and all live in `src/scripts/`. | Leave them. Moving them gains nothing and changes the documented convention. New astro-only helpers (`getPublishedPosts`, B3) go in `src/lib/`, because they import `astro:content` and cannot run under `node:test`. |

### E. Documentation drift (CLAUDE.md)

CLAUDE.md is currently wrong in these places. Fix it in the same change that makes them wrong or right:

- It says there is no 404 page. `src/pages/404.astro` exists.
- It says `/resume` "isn't wired up yet". The header already links `RESUME_URL` (`consts.ts`) in a new tab.
- It says the mobile nav is in `Header.astro`. That file doesn't exist until B7.
- Add the new modules: `SectionHeader`, `TagList`, `PostDate`, `EmailReveal`, `Header`, `Footer`, `src/lib/blog.ts`, `calendly-loader`, `createBlogFilter`, `.heading-md`, `.card-text`.

### Keep as is (looked like duplication, isn't)

- `.btn-secondary`, `.email-copy-btn`, `.tag-chip`, `.tag-pill`: differ in padding, radius, font and states, and CLAUDE.md says not to merge them.
- `.blog-meta` (0.8125rem) and `.blog-date` (0.75rem): same family and colour, different size and context.
- Per-feature `@media (min-width: 768px)` blocks: they sit beside the component they affect, and media queries can't use custom properties for breakpoints anyway.
- `src/content/**` placeholder posts and projects: content, not code. Replacing them is the owner's call (open question 6).

---

## Rollout

Four phases, each its own commit, each leaving `npm test` and `npm run build` green. Order is by risk, lowest first:

1. **Delete and tidy** (A, C3, C7, C10, B11, B9, D5): near-zero risk.
2. **Extract components** (B1–B8, B10): markup only. Compare built HTML before and after for pages that shouldn't change (a `diff` of `dist/` apart from the intended title change).
3. **Extract and test logic** (D1–D4): add the tests first, then move the code, then confirm the tests pass against the extracted version.
4. **CSS consolidation** (C1, C2, C4, C8, C9, then C5 and C6 if approved): last, with visual checks at the four widths above, since this is where regressions hide.

Refactors need regression tests or verification (CLAUDE.md), so each phase's exit check is the built-HTML diff for 2, the new unit tests for 3 and the visual widths for 4.

## Expected result

Rough estimate, not a measured figure: about 8 new small files (`SectionHeader`, `TagList`, `PostDate`, `EmailReveal`, `Header`, `Footer`, `lib/blog.ts`, `calendly-loader.ts`, plus `css-rules.ts`), 3 deleted files, about 40–60 fewer CSS lines, `BaseLayout`, `Hero` and `blog/index` each noticeably smaller, and Calendly and the blog filter covered by tests for the first time.

## Noticed, not in scope

- Every page has an `<h1>` in the header (the brand), and blog posts add a second one. The hero name is an `h2`. Worth fixing separately.
- No `<meta name="description">` or Open Graph tags. For a site meant to convert visitors, this matters.
- `.email-copy-btn:hover` sets `background: var(--color-bg)`, which is `#fff`, the same as the resting `--color-surface`, so the hover background change does nothing visible.
- `Projects.astro` would throw if the projects collection were empty (it destructures `featured` from `[]`).
- `src/assets/the_one.png` is a 3.6 MB source image. `astro:assets` optimizes the output, so this affects repo size only.

## Open questions for the owner

1. Is a web manifest planned (A2)? If yes, keep `icon-512.png`.
2. OK to change the 404 tab title separator from `|` to `·` for consistency (B8)?
3. OK for the 404 title to grow by 0.25rem when merged into `.heading-md` (C1)?
4. Is `.book-call` → `.btn` worth the risk (C5), or should it stay as its own class?
5. Do you want the optional `.stack` utility (C6)?
6. Should the placeholder blog posts and projects stay until real content exists?

My calls so far, which you can override: `src/lib/` for astro-only helpers (D6), JSON for `data-tags` (D3), `.heading-md` over per-page size overrides (C1), and leaving `src/scripts/` as it is.
