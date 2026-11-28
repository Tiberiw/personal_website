# Portfolio website

## Project description

Personal portfolio and landing page for Tiberiu Amarie (AI engineer): selected work, experience, a blog (mostly AI), and ways to get in touch. The site exists to get recruiters and hiring managers to contact him for AI engineering roles. Speed, trust, and a clean mobile experience come first. It's a static Astro site with no backend, and it should stay that way unless a feature truly can't work without one.

## Commands

- `npm run dev`: dev server. In agent sessions, run it in the background with `npx astro dev --background` and manage it with `npx astro dev stop|status|logs`.
- `npm run build`: static build to `dist/`. Also type-checks content collection schemas.
- `npm run preview`: serve the built `dist/`.
- `npm test`: runs every `src/**/*.test.ts` with Node's built-in test runner (`node:test`, native TS type-stripping, Node >= 22.12). There is no Jest/Vitest.
- Single test file: `node --test --disable-warning=ExperimentalWarning src/scripts/email-reveal.test.ts`
- Single test by name: add `--test-name-pattern="<regex>"`.

## Architecture

- **Layout:** every page wraps itself in `src/layouts/BaseLayout.astro`, which renders `Head.astro` and holds the header, `<main>` slot, and footer markup inline (there are no separate Header/Footer components). BaseLayout imports `src/styles/global.css` once, for the whole site.
- **Routes:** `/` (`src/pages/index.astro`: Hero → Experience → Projects → Education → Writing → About → Contact; Experience and Education share `TimelineSection.astro`. Client Pulse is employer work, so it lives in the Experience entry, not as a project card. Experience entries stay short and broad (one or two sentences, no stack tags); the details live in the resume), `/blog` (list with search and tag filter), `/blog/[id]` (statically generated from the blog collection), and `src/pages/404.astro` (styled not-found page that links home). The header's Resume link is external: it opens `RESUME_URL` from `src/consts.ts` (a Google Doc `/preview` URL) in a new tab, so don't build a `/resume` page. Site-wide constants (email, social URLs, resume) live in `src/consts.ts`.
- **Content collections** (`src/content.config.ts`):
  - `blog`: Markdown in `src/content/blog/`. Frontmatter fields: `title`, `description`, `pubDate`, `tags`, `draft`. Posts with `draft: true` are left out everywhere; always load posts through `getPublishedPosts()` in `src/lib/posts.ts` (published only, newest first). Post cards use `BlogCard.astro` on both `/blog` and the home Writing section. To publish a post, add a `.md` file and redeploy.
  - `projects`: one JSON file per project in `src/content/projects/`. `image` (optional) is a path relative to the JSON file, pointing into `src/assets/` so `astro:assets` can optimize it. `caseStudyUrl`, `demoUrl`, `githubUrl` and `outcomeLink` (`{ label, href }`, appended to the outcome after a space) are optional; `ProjectCard.astro` only renders the buttons that exist, and a card without an image gets `.project-card-text-only`. Never use placeholder images or `#` links. `description` (and timeline `line`s) support `**bold**` and `[label](https://url)`, rendered by `InlineText.astro` via `parseInline` in `src/scripts/inline-markup.ts`. Bold is for key numbers only. `order` sets the sort. Every card uses the same layout (stacked on phones, image left and text right from 768px), so a new project needs no extra CSS.
- **Head / sharing / SEO:** `Head.astro` takes `title`, `description`, `ogType`, `noindex`, `jsonLd` and `publishedTime` (BaseLayout passes its props through) and renders the meta description, author, canonical link (or `noindex`), JSON-LD, Open Graph (`article:published_time` on posts) and Twitter tags. The 1200×630 share image is generated from the portrait with `getImage`. `site` is `https://tiberiu.ai`, with `build.format: 'file'` and `trailingSlash: 'never'` so Cloudflare Pages serves `/blog` without a redirect; internal links never end in `/`. `canonicalPath` in `src/scripts/seo.ts` turns build paths (`/blog.html`) into clean ones. The home page passes a `Person` schema, posts a `BlogPosting`. `src/pages/sitemap.xml.ts` lists `/`, `/blog` and published posts; `public/robots.txt` points to it.
- **Email reveal:** `EmailReveal.astro` renders an `.icon-list` that starts with an email icon button (it reveals the address and a copy button below the row), wired to `createEmailReveal`. The address is never in the HTML or the repo as plain text: `consts.ts` holds `EMAIL_ENCODED` (base64), the component puts it in `data-email`, and the script decodes it into the empty address span when the button is pressed, so harvesters scanning for `name@domain` find nothing (Cloudflare's Email Address Obfuscation is off because it isn't needed). Extra `<li>` icons go in its slot; the contact section passes `SocialLinks.astro` (LinkedIn, GitHub, YouTube). The hero and the contact section both use it with `SocialLinks.astro`; the hero has no buttons.
- **Client JS:** plain inline `<script>` tags in `.astro` files. There is no UI framework on the client. Logic that's worth testing lives in `src/scripts/*.ts` as pure factories with injected dependencies (for example, `createEmailReveal` receives its DOM elements and a `writeToClipboard` function), so tests can use fakes and `t.mock.timers`. Pure helpers live there too (`blog-filter.ts`, `reading-time.ts`, `format-date.ts`, `inline-markup.ts`), each with a colocated `*.test.ts`. Follow this pattern for new interactive behavior.
- **Calendly:** `CalendlyButton.astro` renders a normal link. It loads the Calendly widget only when the user shows intent (hover, focus, or touch) and opens it as a popup on click. If the script is blocked, the click falls back to normal navigation. Use this component for any new "book a call" CTA and never load Calendly when the page loads.
- **Mobile nav:** a native `popover` element (`#nav-links`) in the BaseLayout header, with no JS toggle.
- **Icons:** `astro-icon` with the `mdi` and `simple-icons` Iconify sets (`<Icon name="simple-icons:github" />`).

## Design system (`src/styles/global.css`)

All styling lives in this one global stylesheet: tokens on `:root` (colors, radii, shadows, transitions) plus shared classes (`.btn`, `.btn-primary`, `.card`, `.section`, `.heading-lg`, `.subtitle`, `.tag-chip`, …). No Tailwind, no scoped component styles, no CSS preprocessor.

- Reuse existing classes and tokens before you add new ones. Responsive behavior is done entirely with class-based `@media` rules, so renaming or dropping a class can break layouts on other pages.
- Don't merge rules just because they look alike. Similar-looking pill/chip rules (`.btn-secondary`, `.email-copy-btn`, `.tag-chip`, …) differ in small ways that are easy to miss.
- Some JS constants are tied to CSS values. For example, `PANEL_TRANSITION_MS` in `email-reveal.ts` must match the `.email-panel` transition. CSS invariants can be tested by parsing the stylesheet (see `src/styles/project-image.test.ts`, which enforces the 16:9 `.project-image` ratio).
- Design for mobile first. Every change must look right at phone widths.
- The hero fills exactly the first screen below the header (`100svh - var(--header-height)`) on every device, and the next section (Experience) must only appear after scrolling. On phones the hero content is top-aligned (centered from 768px) and the photo has a fixed size (no chips) and may sit partly below the first screen; never size phone layout from viewport-height units or height media queries, because iOS Safari recalculates them as its toolbars collapse on scroll, so things resize while scrolling (`src/styles/hero.test.ts` enforces this). Adding hero content means re-checking short phones (360×640, 390×664) and short laptops (1024×600): the hero text and contact icons must stay on the first screen. From 768px the hero email panel floats over the content so opening it moves nothing; on phones it pushes the photo down.

## Rules

- **Never add a dependency** (npm package, integration, framework, or tooling) without asking first. Prefer plain HTML/CSS/JS and built-in Astro features (`astro:assets`, `astro-icon`) for media.
- Keep code minimal. Before you finish, check whether new code duplicates something existing and can be merged into it. Pull logic out into small single-purpose components and pure functions. Refactors of existing behavior need regression tests or verification.
