# Website copy dump: Tiberiu Amarie portfolio

Everything a copywriter needs: who the site is for, what it must achieve, every piece of text currently on the site (where it lives in the code and the space it has to fit), and the known gaps.

---

## 1. About the site

**Owner:** Tiberiu Amarie, AI & software engineer. He has a computer science degree and a master's in AI, and has built AI products in the finance and medical sectors.

**What the site is:** a personal portfolio and landing page that works as the CV of his personal brand. Visitors are people trying to reach him, learn about him, or contact him about client work, jobs, or collaborations.

**Primary goal:** turn visitors into clients. The main conversion is **booking a call**. It's a free 30-minute Calendly call that opens in a popup on the site.

**What the copy should get across:** reliable, efficient, smart, and easy to work with. Speed, trust, and a clean mobile experience come first.

**Target audience:** startups and businesses that want to put AI to work: AI agents, LLM-powered features, and the software around them, from first idea to production.

**Tone of the current copy:** first person, plain, confident, no hype.

**Mobile first:** most visitors will read this on a phone, so short lines and short paragraphs matter.

### Site structure

| Page | URL | Purpose |
|---|---|---|
| Home | `/` | Hero → About me → Projects → Contact CTA. The most important page, built for conversion. |
| Blog | `/blog` | List of posts with search and tag filter. Mostly about AI engineering. |
| Blog post | `/blog/<post-id>` | Single article. |
| Resume | external | The header link opens a Google Doc (read-only) in a new tab. There's no resume page on the site. |
| Book a Call | popup | Calendly popup. Appears in the header, the hero, and the contact section. |
| 404 | any unknown URL | "Page not found", with a link back home. |

### Contact points shown on the site

- Email: amarietiberiu11@gmail.com (shown when the visitor clicks the email icon in the hero, with a copy button)
- LinkedIn: https://www.linkedin.com/in/tiberiuamarie/
- GitHub: https://github.com/Tiberiw
- YouTube: https://www.youtube.com/@TiberiuAm
- Calendly: https://calendly.com/tiberiuamarie/30min

---

## 2. Current copy, section by section

Each block lists the exact text on the page today, the source file it lives in, and the space it has to fit.

### 2.1 Global: header (every page)
Source: `src/layouts/BaseLayout.astro`

| Element | Current text | Notes |
|---|---|---|
| Brand / logo (links home) | Tiberiu Amarie | |
| Nav link | Blog | |
| Nav link | Resume | Opens the Google Doc |
| Nav button | Book a Call | Opens Calendly. Keep it 1–3 words. |

On phones, the nav collapses into a menu button.

### 2.2 Global: footer (every page)
Source: `src/layouts/BaseLayout.astro`

> © 2026 Tiberiu Amarie. All rights reserved.

(The year updates automatically.)

### 2.3 Browser tab titles
Source: `src/components/Head.astro` and each page

| Page | `<title>` |
|---|---|
| Home | Tiberiu Amarie |
| Blog | Blog · Tiberiu Amarie |
| Blog post | `<Post title>` · Tiberiu Amarie |
| 404 | Page not found \| Tiberiu Amarie |

There's **no meta description** and **no social share (Open Graph) text** yet. See gaps.

### 2.4 Home: hero (first screen)
Source: `src/components/Hero.astro`

| Element | Current text | Space |
|---|---|---|
| Eyebrow (small label above name) | AI & Software Engineer | One short line |
| Main heading | Tiberiu Amarie | His name |
| Description | I design and build AI agents, LLM-powered features, and the software around them, from first idea to production. For teams that want to put AI to work. | 1–2 sentences. Sits next to his photo on desktop and above it on mobile. |
| Secondary button | View Projects | Scrolls to Projects. 1–3 words. |
| Primary button | Book a Call → | Opens Calendly. 1–3 words. |
| Icon links | LinkedIn, Email, GitHub, YouTube | Icons only, no visible text |
| Chips under the photo ("Areas of expertise") | Agentic Systems · LLM Apps · Full-stack | 3 chips, 1–2 words each |
| Photo alt text | Portrait of Tiberiu Amarie | |

### 2.5 Home: about me
Source: `src/components/About.astro`

**Heading:** About me

**Body:**

> I'm an AI and software engineer with a computer science degree and a master's in AI. I build AI agents, LLM-powered features, and the software around them, working with startups and businesses from the first idea through to production.
>
> I've built AI products in the finance and medical sectors, where accuracy and reliability aren't optional.
>
> I care about software that holds up in real use: fast, reliable, and simple enough that your team can own it after I'm done.

**Link:** View my resume →

Three short paragraphs. The first one repeats a lot of the hero description.

### 2.6 Home: projects
Source: heading in `src/components/Projects.astro`, each card in `src/content/projects/*.json`

**Heading:** Projects
**Subtitle:** A few things I've built

The first project is a large "featured" card. The others go in a grid below it.

Each card has:
- **Title:** short product name
- **Description:** 1–2 sentences, about 150–250 characters. Smaller cards cut off long text.
- **Outcome:** optional. One line with a concrete, measurable result; it's the strongest trust signal on the card.
- **Stack tags:** 3–6 short technology names
- **Buttons:** "Live Demo" (optional) and "GitHub" (always shown)
- A 16:9 screenshot

#### Project 1 (featured): MedSpeech
- **Description:** A web app that lets doctors record patient consultations and get written transcripts automatically, cutting time spent on paperwork. It runs on a speech-recognition model tuned for medical language.
- **Outcome:** Fine-tuned Whisper reaches 8.26% word error rate on medical speech, down from 8.75% for the base model.
- **Stack:** PyTorch · Whisper + LoRA · Angular · NestJS · PostgreSQL · Docker
- **Links:** Live Demo (https://medspeech.pages.dev), GitHub
- **Context:** this was his bachelor's thesis. Whisper (an OpenAI speech model) was fine-tuned with LoRA on medical speech.

#### Project 2: Confident
- **Description:** A web app for dental clinics that reads panoramic X-rays with AI, flags likely problems and numbers each tooth, then lets the dentist check the results and download a finished PDF report.
- **Outcome:** *(none yet)*
- **Stack:** React · TypeScript · TensorFlow.js · YOLO11 · Firebase · Cloudflare Pages
- **Links:** Live Demo (https://confident-1h3.pages.dev), GitHub

#### Project 3: *(placeholder, not filled in yet)*
- This will be a research project (training models). It has no live demo.

**Fixed button labels on every card:** Live Demo · GitHub

### 2.7 Home: contact / final CTA
Source: `src/components/Contact.astro`

| Element | Current text |
|---|---|
| Heading | Let's Build Something Great |
| Subtitle | Have a project in mind? Let's hop on a quick call and talk through it. |
| Button | Book a Call → |

### 2.8 Blog list page (`/blog`)
Source: `src/pages/blog/index.astro`

| Element | Current text |
|---|---|
| Heading | Blog |
| Subtitle | Notes on AI engineering and agentic systems |
| Counter | `5/5 posts · 11 tags` (automatic; the first number drops while searching) |
| Search placeholder | Search by title or tag… |
| Filter "all" chip | All |
| Empty state | No posts match your search. |

Each blog card shows the date, title, description, and #tags.

### 2.9 Blog post page
Source: `src/pages/blog/[id].astro`

| Element | Current text |
|---|---|
| Back link | ← All posts |
| Meta line | `<date> · <N> min read` (automatic) |

### 2.10 Blog posts (titles and descriptions as shown on the cards)
Source: `src/content/blog/*.md`

| Status | Title | Description |
|---|---|---|
| **Real post** (Sep 28, 2026) | How Tokenizers Work in LLMs | A practical explanation of tokenization — what tokens are, how BPE, WordPiece and Unigram build a vocabulary, and why it quietly shapes cost, context and model behaviour. |
| Placeholder | Designing Reliable AI Agents | Placeholder post — notes on planning, tool use and failure recovery in agentic systems. |
| Placeholder | RAG Beyond the Basics | Placeholder post — chunking strategies, hybrid search and reranking for retrieval-augmented generation. |
| Placeholder | Typed Python for ML Pipelines | Placeholder post — using type hints and Pydantic to keep data pipelines honest. |
| Placeholder | Evaluating LLM Outputs in Production | Placeholder post — offline evals, LLM-as-judge and monitoring once a model ships. |

The full article (about 1,300 words) is in `src/content/blog/how-llm-tokenizers-work.md`. It isn't included here because this dump covers the site copy.

### 2.11 404 page
Source: `src/pages/404.astro`

| Element | Current text |
|---|---|
| Small label | 404 |
| Heading | Page not found |
| Body | The page you're looking for doesn't exist or has moved. |
| Button | ← Back to home |

---

## 3. Known gaps and open questions for the copywriter

1. **No meta description or social share text.** Google results and LinkedIn/X link previews have nothing to show besides the name. Needed: a meta description of about 150–160 characters for the home page and the blog page, and an Open Graph title and description.
2. **The home page tab title is just the name** ("Tiberiu Amarie"). It could include the role or value, e.g. "Tiberiu Amarie · AI & Software Engineer".
3. **No services section.** The site is meant to show what he can build for clients, but the only place that says it is the one-sentence hero description and three chips. Consider a short "What I do" / services block between About and Projects.
4. **The hero and About repeat each other.** Both say "AI agents, LLM-powered features, and the software around them… first idea to production."
5. **The contact heading is generic** ("Let's Build Something Great"). There's room to say what the call is: free, 30 minutes, what the visitor gets out of it.
6. **"Book a Call" is labeled inconsistently:** "Book a Call" in the header and "Book a Call →" in the hero and contact section. That's a small thing, but the label should be chosen deliberately.
7. **Confident has no outcome line.** It needs a concrete result, e.g. model accuracy or time saved per X-ray.
8. **Project 3 isn't written yet** (a research / model-training project).
9. **Four placeholder blog posts are currently published** with "Placeholder post —" descriptions. They need to be written, hidden, or removed before launch.
10. **No social proof yet:** no testimonials, client names or logos. If any exist, they'd strengthen conversion.

---

## 4. How to hand back changes

For each change, give the section (e.g. "2.4 Hero → Description") and the new text. Keep within the space notes above, especially on mobile: short sentences, and 1–3 words on buttons and chips.
