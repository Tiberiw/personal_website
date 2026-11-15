# Portfolio website

## Project description

Personal portfolio and landing page for Tiberiu Amarie (AI/software engineer): projects, services, a blog (mostly AI), and a "Book a Call" flow. The site exists to convert visitors into clients, so speed, trust, and a clean mobile experience come first. It's a static Astro site with no backend, and it should stay that way unless a feature truly can't work without one.

## Commands

- `npm run dev`: dev server. In agent sessions, run it in the background with `npx astro dev --background` and manage it with `npx astro dev stop|status|logs`.
- `npm run build`: static build to `dist/`. Also type-checks content collection schemas.
- `npm run preview`: serve the built `dist/`.
- `npm test`: runs every `src/**/*.test.ts` with Node's built-in test runner (`node:test`, native TS type-stripping, Node >= 22.12). There is no Jest/Vitest.
- Single test file: `node --test --disable-warning=ExperimentalWarning src/scripts/email-reveal.test.ts`
- Single test by name: add `--test-name-pattern="<regex>"`.

## Architecture

- **Layout:** every page wraps itself in `src/layouts/BaseLayout.astro`, which renders `Head.astro` and holds the header, `<main>` slot, and footer markup inline (there are no separate Header/Footer components). BaseLayout imports `src/styles/global.css` once, for the whole site.
- **Routes:** `/` (`src/pages/index.astro`: hero, projects, contact CTA), `/blog` (list with search and tag filter), `/blog/[id]` (statically generated from the blog collection), and `src/pages/404.astro` (styled not-found page that links home). The header's Resume link is external: it opens `RESUME_URL` from `src/consts.ts` (a Google Doc `/preview` URL) in a new tab, so don't build a `/resume` page. Site-wide constants (email, social URLs, resume) live in `src/consts.ts`.
- **Content collections** (`src/content.config.ts`):
  - `blog`: Markdown in `src/content/blog/`. Frontmatter fields: `title`, `description`, `pubDate`, `tags`, `draft`. Posts with `draft: true` are left out of both the list and the generated routes. To publish a post, add a `.md` file and redeploy.
  - `projects`: one JSON file per project in `src/content/projects/`. `image` is a path relative to the JSON file, pointing into `src/assets/` so `astro:assets` can optimize it. `order` sets the sort, and the lowest one becomes the featured card in `Projects.astro`.
- **Client JS:** plain inline `<script>` tags in `.astro` files. There is no UI framework on the client. Logic that's worth testing lives in `src/scripts/*.ts` as pure factories with injected dependencies (for example, `createEmailReveal` receives its DOM elements and a `writeToClipboard` function), so tests can use fakes and `t.mock.timers`. Pure helpers live there too (`blog-filter.ts`, `reading-time.ts`, `format-date.ts`), each with a colocated `*.test.ts`. Follow this pattern for new interactive behavior.
- **Calendly:** `CalendlyButton.astro` renders a normal link. It loads the Calendly widget only when the user shows intent (hover, focus, or touch) and opens it as a popup on click. If the script is blocked, the click falls back to normal navigation. Use this component for any new "book a call" CTA and never load Calendly when the page loads.
- **Mobile nav:** a native `popover` element (`#nav-links`) in the BaseLayout header, with no JS toggle.
- **Icons:** `astro-icon` with the `mdi` and `simple-icons` Iconify sets (`<Icon name="simple-icons:github" />`).

## Design system (`src/styles/global.css`)

All styling lives in this one global stylesheet: tokens on `:root` (colors, radii, shadows, transitions) plus shared classes (`.btn`, `.btn-primary`, `.card`, `.section`, `.heading-lg`, `.subtitle`, `.tag-chip`, …). No Tailwind, no scoped component styles, no CSS preprocessor.

- Reuse existing classes and tokens before you add new ones. Responsive behavior is done entirely with class-based `@media` rules, so renaming or dropping a class can break layouts on other pages.
- Don't merge rules just because they look alike. Similar-looking pill/chip rules (`.btn-secondary`, `.email-copy-btn`, `.tag-chip`, …) differ in small ways that are easy to miss.
- Some JS constants are tied to CSS values. For example, `PANEL_TRANSITION_MS` in `email-reveal.ts` must match the `.email-panel` transition. CSS invariants can be tested by parsing the stylesheet (see `src/styles/project-image.test.ts`, which enforces the 16:9 `.project-image` ratio).
- Design for mobile first. Every change must look right at phone widths.

## Rules

- **Never add a dependency** (npm package, integration, framework, or tooling) without asking first. Prefer plain HTML/CSS/JS and built-in Astro features (`astro:assets`, `astro-icon`) for media.
- Keep code minimal. Before you finish, check whether new code duplicates something existing and can be merged into it. Pull logic out into small single-purpose components and pure functions. Refactors of existing behavior need regression tests or verification.
