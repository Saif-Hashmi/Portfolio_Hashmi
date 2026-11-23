# Build My Personal Portfolio: Full Specification

You are a senior product designer and senior frontend engineer working together. Build my personal portfolio website from scratch. It must look **high-end, elegant, unique, and impressive**, at the level of an Awwwards honorable mention, not a template. Every decision below is intentional. Follow it closely, and where something is unspecified, choose the option a top-tier design studio would choose.

Work in phases (see section 14). After each phase, run the dev server, check for errors, and fix them before moving on.

---

## 1. About me (content source)

- **Name:** Saif Ur Rehman Hashmi (display name: **Saif Hashmi**)
- **Role line:** Frontend Developer · Automation & AI Builder
- **Status:** BSCS student (5th semester) at University of Management & Technology (UMT), Lahore. Also working as a developer building internal tools.
- **Location:** Lahore, Pakistan (show the live local time, Asia/Karachi, in the footer and contact section)
- **GitHub:** https://github.com/Saif-Hashmi (username `Saif-Hashmi`)
- **LinkedIn:** `TODO_LINKEDIN_URL` (placeholder; hide the icon if it's empty)
- **Email:** `TODO_EMAIL` (placeholder)
- **Languages I know:** C++, C, Python, JavaScript, HTML5, CSS3
- **Tools/tech I've worked with:** MySQL, n8n, Node.js/Express, .NET (ASP.NET Core Razor Pages), Azure, REST APIs, Git/GitHub
- **Currently learning:** React and modern frontend, Node.js and REST APIs, AI & ML fundamentals, AI agents with n8n
- **Open to:** internships, full-time junior roles, freelance work, collaboration
- **Employer:** do NOT name my employer anywhere. Describe it as "a US-based enterprise software company (B2B integration / EDI platform)".

### Professional work to present as anonymized case studies (no company or client names, no screenshots of real data)

1. **Ticket Status Wall:** a real-time Node.js/Express dashboard showing issue-tracker ticket counts by status for support teams, built for wall-mounted displays.
2. **Ticket Control Center:** a dashboard to search tickets by project and date range with a status breakdown (Node.js/Express + vanilla JS).
3. **Stuck File Monitor:** an ASP.NET Core dashboard that detects EDI files stuck in Azure Storage and surfaces them to support engineers.
4. **Engineering Display Wall:** a full-screen rotating iframe wall that cycles through engineering dashboards on office TVs.
5. **FTP/SFTP Storage Monitor & Throughput Counter:** dashboards tracking remote file counts per server and shift-based inbound/outbound volumes.

For each case study, write: Problem → What I built → Stack → Impact (use qualitative impact; never invent numbers). Show an abstract, generated illustration (UI wireframe-style SVG built in code), never a real screenshot.

All personal data must live in one file: `src/config/site.ts`, so I can edit content without touching components.

---

## 2. Tech stack (mandatory)

- **Next.js 15** (App Router, React Server Components, Server Actions), **TypeScript (strict)**
- **Tailwind CSS v4** with CSS variables for design tokens
- **Motion** (Framer Motion) for component and page animation
- **Lenis** for smooth scrolling (disable it when `prefers-reduced-motion` is set)
- **next-themes** for theme switching (no flash of the wrong theme on load)
- **next/font** for self-hosted fonts (no layout shift)
- **Resend** + **React Email** for the contact form; **zod** for validation
- **lucide-react** for icons, plus simple-icons SVGs for tech logos
- Canvas 2D or a lightweight WebGL shader (via `ogl`, ~10 kB) for the live background. Do NOT use full Three.js.
- ESLint + Prettier, deployable on **Vercel** with zero config
- No UI kit that makes it look generic (no default shadcn look, no Bootstrap). Build components by hand.

---

## 3. Design direction: two themes, one identity

The site has **two fully designed themes** that the visitor switches between with a toggle button. Both must feel equally premium, as two moods of the same brand, not a color inversion.

### 3.1 Dark theme: "Editorial Night" (default for first-time visitors)
- Background `#0A0A0B`, elevated surfaces `#111113`, hairline borders `rgba(255,255,255,0.08)`
- Primary text `#EDEAE4` (warm ivory), secondary `#9A968F`, muted `#5E5B56`
- Accent: **warm amber `#F2A541`**, used sparingly (links, active states, one highlight word in the hero, cursor dot)
- Subtle film-grain noise overlay (SVG turbulence, 3–4% opacity, fixed)
- Feeling: luxury magazine at night, cinematic and calm

### 3.2 Light theme: "Swiss Paper"
- Background `#F4F2ED` (warm paper), surfaces `#FBFAF7`, hairline borders `rgba(17,17,17,0.10)`
- Primary text `#121212`, secondary `#55524D`, muted `#8C8882`
- Accent: **burnt vermilion `#D94A1E`**
- Visible 12-column hairline grid lines in the hero only (very faint)
- Feeling: Swiss International Style poster, precise and airy

### 3.3 Theme toggle (signature interaction)
- Fixed in the top navigation, right side. A custom-designed button with a sun ↔ moon morph animation (SVG path morph or masked circle; not two swapped icons).
- On click, use the **View Transitions API** to do a **circular reveal**: the new theme expands as a circle from the button's position across the screen (~600 ms, ease-in-out). Fall back to a 250 ms crossfade where the API is unsupported, and switch instantly with reduced motion.
- Keyboard shortcut: `T` toggles the theme (show it in the tooltip).
- Remember the choice in localStorage. On first visit, respect the OS `prefers-color-scheme`. No theme flash on load.
- The live background, grain, cursor, and all colors must adapt smoothly to the theme.

### 3.4 Typography
- **Display / headlines:** "Instrument Serif" (regular + italic). Use the italic for emphasis words, e.g. "building *the web* and the *agents* behind it".
- **UI / body:** "Geist Sans" (fallback Inter Tight)
- **Labels, numbers, metadata, code:** "Geist Mono" / "JetBrains Mono"
- Fluid type scale with `clamp()`. The hero headline is roughly 7.5–9 vw on desktop, line-height 0.95, letter-spacing -0.02em.
- Section labels in mono, uppercase, tracked: `01 — ABOUT`, `02 — WORK`, and so on.
- Body text 17–18 px, line-height 1.6, max 68ch.

### 3.5 Layout and spacing
- 12-column grid, max content width 1320 px, side gutters `clamp(24px, 5vw, 80px)`
- Generous vertical rhythm: sections separated by 160–200 px on desktop
- 8-pt spacing scale, consistent border radius (6 px for small elements, 14 px for cards). Restrained: no bubbly UI.
- Asymmetric, editorial compositions (offset images, text hanging off the grid). Avoid centered-everything templates.

---

## 4. Live background animation (must complement, not distract)

Build a **theme-aware, generative "flow field" background**, a slow, living texture:

- A full-viewport `<canvas>` fixed behind the content, rendered with a small GLSL fragment shader (via `ogl`): soft animated **simplex-noise gradient fog** with very slow drift (one full cycle ≈ 30–40 s).
  - Dark theme: deep charcoal with faint amber and indigo glows (opacity 15–25%).
  - Light theme: paper tone with soft peach and stone glows (opacity 10–15%).
- On top, a sparse layer of **~60–90 tiny particles drifting along the noise field** that react gently to the cursor (they part around it within a 120 px radius, with easing).
- In the hero only, the particles faintly connect with hairlines when close (constellation effect), fading out as you scroll down.
- Performance rules:
  - Cap at 60 fps, render at `devicePixelRatio ≤ 1.5`
  - Pause the loop when the tab is hidden (`visibilitychange`) and when the canvas is off-screen
  - Lazy-init after first paint (doesn't block LCP)
  - `prefers-reduced-motion`: render one static frame only
  - Fall back to a CSS radial-gradient if WebGL is unavailable
- Transition colors smoothly when the theme changes (interpolate uniforms over 600 ms).

---

## 5. Motion and micro-interactions

Motion should feel **expensive**: slow-in, precise, never bouncy. The global easing is `cubic-bezier(0.22, 1, 0.36, 1)` and durations are 500–900 ms.

1. **Intro preloader (first visit per session only, ≤ 1.6 s):** a mono counter 00 → 100 plus my monogram "SH" drawn as an SVG stroke, then a curtain wipe reveals the hero. Skip it on repeat visits and with reduced motion.
2. **Hero headline reveal:** split by line, each line slides up from a mask (staggered 80 ms).
3. **Scroll reveals:** fade and translate-up (24 px) once per element using IntersectionObserver / Motion `whileInView`. Images reveal with a clip-path wipe.
4. **Custom cursor (desktop only, pointer: fine):** an 8 px accent dot plus a 36 px ring that lags slightly. It grows and shows a label ("View", "Open", "Live ↗") over project cards, inverts with `mix-blend-mode: difference` over large text, and is hidden on touch devices.
5. **Magnetic buttons:** primary CTAs and social icons pull slightly toward the cursor (max 8 px).
6. **Project cards:** on hover, a subtle 3D tilt (max 4°), the image scales to 1.04, the accent arrow slides diagonally, and the border glows with the accent.
7. **Navigation:** hides on scroll down and reappears on scroll up. Has a blurred glass background (`backdrop-filter: blur(14px)`) once you scroll past the hero. The active section link gets an animated underline.
8. **Scroll progress:** a thin 2 px accent line at the very top of the viewport.
9. **Marquee:** an infinite, slow, pause-on-hover marquee of technologies between sections, in big outline/serif type.
10. **Text scramble effect** on the mono section labels when they enter the view (subtle, 400 ms).
11. **Page transitions** between routes (home ↔ project detail ↔ 404): a fade plus a slight vertical shift via the View Transitions API.
12. Everything respects `prefers-reduced-motion`: animations become opacity-only or are removed.

---

## 6. Sections (single-page home + detail routes)

### Navigation (fixed)
Left: the "SH" monogram (links to top) and my name in mono. Center/right: About, Work, Projects, Experience, Certificates, Contact. Far right: the theme toggle and a "Resume ↓" button. Add a **⌘K / Ctrl+K command palette** to jump to sections, toggle the theme, copy my email, open GitHub, and download the resume.

### 01 — Hero (100 vh)
- Small mono eyebrow with a status pill: a pulsing green dot and "Available for internships & freelance — 2026".
- Huge serif headline (3 lines), e.g.: *"Saif Hashmi — I design & build **elegant interfaces** and the *automations* behind them."* (the accent color goes on one phrase only)
- A one-sentence sub-headline: frontend developer and CS student from Lahore, building web apps, internal dashboards, and AI-powered n8n workflows.
- CTAs: **"View my work"** (primary, magnetic) and **"Download résumé"** (ghost)
- Bottom row in mono: Lahore, PK · local time (live) · "Scroll" indicator with an animated line
- Social links: GitHub, LinkedIn, Email

### 02 — About
- A two-column editorial layout: my profile picture on the left, 3 short paragraphs in a confident first-person voice on the right.
- **Profile picture treatment (important, it must look premium):**
  - Source: `/public/images/portrait.jpg` (I'll provide it; use a tasteful placeholder silhouette until then). Serve it through `next/image` with `priority` (when it's above the fold), a blur placeholder, AVIF/WebP, and alt text "Portrait of Saif Hashmi".
  - Tall 4:5 frame with 14 px radius, sitting slightly offset from the grid, with a thin accent-colored outline frame offset 12 px behind it (like a mat behind a print).
  - Default state: a subtle **duotone** in the theme colors (dark theme: charcoal + amber; light theme: stone + vermilion), applied via a CSS/SVG filter so I don't need two images.
  - **Hover:** it smoothly transitions to full color over 600 ms, scales to 1.03, and the offset frame moves toward the photo. The cursor shows "Hi 👋". A subtle parallax follows the mouse (max 10 px) inside the frame.
  - **Scroll-in reveal:** a clip-path wipe from bottom to top, plus slight parallax while scrolling.
  - A small floating badge overlapping the corner: a pulsing green dot and "Based in Lahore, PK".
- Reuse the same photo as a **small circular avatar** (40 px) next to the status pill in the Hero, in the Contact section beside my email, and in the generated OG image.
- **Stat strip** (animated count-up): years coding · projects on GitHub (live count from the API) · technologies · "∞ curiosity". No invented numbers: compute what you can, and leave the rest as editable config.
- A "Currently" card: currently learning / building / reading (from config).

### 03 — Skills & Stack
- Not a boring progress-bar list. Use a **bento grid** of categories: Languages, Frontend, Backend, Automation & AI, Databases, Cloud & Tools. Each tile shows tech logos with names and a one-line "how I use it".
- Hover lights up the tile with a spotlight effect that follows the cursor (radial gradient at the mouse position).
- A big technology marquee follows.

### 04 — Selected Work (case studies)
- The 5 anonymized professional case studies from section 1, as large alternating editorial rows: number (01–05), title, one-liner, stack tags, and a generated abstract dashboard illustration (SVG, theme-aware).
- Each opens `/work/[slug]`, a detail page with: hero, overview, problem, approach, architecture diagram (simple SVG boxes and arrows), stack, outcome, and "Next case study →" navigation.
- Label clearly: "Professional work — code is private."

### 05 — Projects (live from GitHub)
This is the core requirement. Do it exactly:

- **Fetch all my public repositories** from the GitHub REST API at build time with ISR:
  `GET https://api.github.com/users/Saif-Hashmi/repos?per_page=100&sort=updated`
  using `fetch(..., { next: { revalidate: 3600 } })`. Use an optional `GITHUB_TOKEN` env var for higher rate limits. New repos appear automatically within an hour, with no redeploy needed.
- Exclude: forks (configurable), archived repos, and my profile README repo (`Saif-Hashmi/Saif-Hashmi`). Support an `excludeRepos` list and a `featuredRepos` list (pinned first) in `site.ts`.
- **Each project card shows:** repo name (prettified: `my-cool-app` → "My Cool App"), description, primary language with its color dot, topics as tags, stars, forks, and the "Updated 3 days ago" relative date. Also show a preview image: use `https://opengraph.githubassets.com/1/Saif-Hashmi/{repo}` by default, overridden by `/public/projects/{repo}.png` if it exists (config map).
- **Clicking the card opens the GitHub repository** (`html_url`) in a new tab (`target="_blank" rel="noopener noreferrer"`).
- **Live demo button:** if a repo has a live website, show a prominent **"Live site ↗"** button that opens it. Detection order:
  1. The repo's `homepage` field (the "Website" field in GitHub repo settings)
  2. If `has_pages` is true → `https://saif-hashmi.github.io/{repo}/`
  3. A manual override map in `site.ts` (`liveUrls: { repoName: url }`)
  The Live button must not trigger the card's GitHub click (stop propagation). Separate it visually: the card shows both a "Code" icon and a "Live" button.
- **Filters:** "All", a filter per language (generated from the data), and "Has live demo". Animate the layout with Motion `layout` and `AnimatePresence`. Add a search input that filters by name, description, and topics.
- Show 6 cards plus a **"Show all N projects"** button that expands with animation, and a final card: "See everything on GitHub →".
- A **GitHub contribution graph** (fetch from `https://github-contributions-api.jogruber.de/v4/Saif-Hashmi?y=last`, with ISR), rendered as a custom, theme-colored heatmap (not an embedded image).
- **Resilience:** if the API fails or rate-limits, use a cached `fallback-repos.json` (generate it during build) and never show a broken section. Add loading skeletons that match the card layout.

### 06 — Experience & Education (timeline)
- A vertical timeline with a line that draws itself as you scroll.
- **Developer**, US-based enterprise software company (B2B/EDI integration), `TODO_START_DATE`–Present: internal dashboards, monitoring tools, Azure, .NET, Node.js, EDI/AS2 integrations.
- **BSCS**, University of Management & Technology (UMT), Lahore, `TODO_START_YEAR`–`TODO_GRAD_YEAR` (currently 5th semester). Relevant coursework is listed in config.
- Certificates are shown in their own section (07 below), not inside the timeline.

### 07 — Certificates & Achievements
- All data comes from a `certificates` array in `site.ts`. Each entry has: `title`, `issuer` (e.g. Coursera, Google, Meta, freeCodeCamp, UMT), `issueDate`, `credentialId` (optional), `verifyUrl` (optional), `image` (`/public/certificates/{slug}.jpg` or `.png`), `pdf` (optional), `skills[]`, and `featured` (boolean).
- **Layout:** an elegant **horizontal drag-to-scroll gallery** (desktop: drag with the mouse or scroll with the wheel and shift; snap points). Each certificate is a card in a thin frame, like a framed print on a gallery wall.
  - The card front shows the certificate image (`next/image`, blur placeholder), title, issuer logo or name, and month/year in mono.
  - **Hover:** the card lifts 6 px, a soft accent-colored shadow appears, the image slightly zooms, and the custom cursor changes to "View". The other cards dim to 60% opacity to focus attention.
- **Click opens a lightbox** (Motion shared-layout animation that expands the card smoothly into the lightbox):
  - A large high-resolution certificate image with zoom (click or scroll to zoom, drag to pan)
  - Details panel: title, issuer, date, credential ID, skills tags, and a **"Verify credential ↗"** button (opens `verifyUrl` in a new tab) plus a "Download PDF" button if `pdf` exists
  - Keyboard: ← / → for previous/next, Esc to close, with focus trapped inside the lightbox. The background content is blurred.
- Filter chips by issuer or category (e.g. "Web Development", "AI & ML", "Automation", "Academic") if there are more than 6 certificates.
- A counter in the section header: `07 — CERTIFICATES (N)`.
- Featured certificates appear first. If the array is empty, hide the whole section and its nav link automatically.
- **Achievements** strip below the gallery (optional array): hackathons, competitions, dean's list, and similar. Each is shown as a compact row with year, title, and a one-line description.
- SEO: add each certificate to the `Person` JSON-LD as `hasCredential` (`EducationalOccupationalCredential`).

### 08 — Services / What I can do for you (for freelance)
Three or four elegant cards: **Frontend Development** (React/Next.js, responsive, pixel-perfect), **Workflow Automation with n8n** (AI agents, integrations, business process automation), **Internal Dashboards & Tools**, and **API Integrations**. Each card gets a short line and a "Let's talk →" link to Contact.

### 09 — Contact
- A huge serif line: *"Let's build something **remarkable**."*
- On the left: email (click to copy with a toast "Copied ✓"), location, local time, socials, and the "Typical reply: within 24 h" line.
- On the right: a **working contact form** with name, email, subject (a select: Internship / Freelance / Collaboration / Just saying hi), and message.
  - A Server Action plus zod validation on both client and server, with inline error messages
  - Send via **Resend** to `CONTACT_TO_EMAIL`, and an auto-reply to the sender (React Email templates styled like the site)
  - Spam protection: a honeypot field, a minimum time-to-submit (3 s), and a simple IP rate limit (5 per hour, in-memory or Upstash if env present)
  - States: idle, loading (button shows a spinner and text change), success (an animated checkmark and message), error (a retry option plus a fallback mailto link)
- Env vars: `RESEND_API_KEY`, `CONTACT_TO_EMAIL`, `CONTACT_FROM_EMAIL`. Document them in `.env.example`.

### Footer
Big outlined "SAIF HASHMI" wordmark spanning the full width. Nav links repeat, socials, "Designed & built by Saif Hashmi" plus the year, the live Lahore time, a "Back to top ↑" magnetic button, and a small line in mono: "Built with Next.js · Hosted on Vercel".

### Extra pages
- **`/resume`:** redirects to / serves `/public/resume/Saif-Hashmi-Resume.pdf` (download attribute with a proper filename). The Resume button in the nav and hero triggers the download.
- **Custom 404:** a large serif "404", a witty line ("This page wandered off. Probably automating something."), the live background, and a link home.
- **`/work/[slug]`** case study pages (statically generated).

---

## 7. Desktop & laptop optimization (primary target)

The site is designed **desktop-first** for laptops and monitors, but must still work well on tablets and phones (Google indexes mobile-first, so this matters for SEO).

- Design and test at these widths: **1280, 1366, 1440, 1536, 1920, and 2560 px**. Nothing should look stretched on ultrawide: cap the content at 1320 px, and only the background and marquee go full-bleed.
- Laptop heights (≈ 700–800 px viewport): the hero must fit without cut-off. Use `min-height: 100svh` and scale the type by height too (`clamp` with `vh`).
- Hover states, custom cursor, magnetic effects, and tilt: desktop only (`@media (hover: hover) and (pointer: fine)`).
- Full keyboard navigation and visible, elegant focus rings (accent outline with 3 px offset).
- Below 1024 px: simplify the layouts (single column), disable the cursor and tilt, reduce particles to 30, and use a full-screen animated menu for nav.
- Test in Chrome, Edge, Firefox, and Safari.

---

## 8. SEO (must be excellent)

- Use the Next.js **Metadata API** in the root layout plus per-page metadata: title template `%s — Saif Hashmi`, default title "Saif Hashmi — Frontend Developer & Automation Builder | Lahore", and a description of about 155 characters with keywords (frontend developer Lahore, React, Next.js, n8n automation, AI agents, portfolio).
- `metadataBase` from `NEXT_PUBLIC_SITE_URL`, canonical URLs on every page.
- **Open Graph + Twitter cards** for every page. Generate dynamic OG images with `next/og` (`opengraph-image.tsx`), styled like the site (dark editorial, serif name, role, accent line). Case study pages get their own OG image with the case title.
- **JSON-LD structured data:** `Person` (name, alternateName "Saif Ur Rehman Hashmi", jobTitle, alumniOf UMT, address Lahore, sameAs GitHub/LinkedIn, knowsAbout skills), `WebSite`, `ProfilePage`, and `CreativeWork` for each case study.
- `app/sitemap.ts` (includes all routes and case studies with lastModified), `app/robots.ts`, `manifest.webmanifest`, and a full favicon set (SVG favicon of the SH monogram, apple-touch-icon, theme-color for both themes).
- Semantic HTML: one `<h1>` per page, correct heading hierarchy, `<main>`, `<nav>`, `<section aria-labelledby>`, `<footer>`. Descriptive alt text for all images.
- All text content is server-rendered (no content hidden behind client-only rendering). Animations must not hide content from crawlers: the initial HTML includes all text.
- Clean URLs, `lang="en"`, Google Search Console verification meta via env var (`NEXT_PUBLIC_GSC_VERIFICATION`), optional Vercel Analytics + Speed Insights.

---

## 9. Performance budget (non-negotiable)

- **Lighthouse (desktop): Performance ≥ 95, Accessibility 100, Best Practices 100, SEO 100.** Mobile Performance ≥ 85.
- Core Web Vitals: LCP < 2.0 s, CLS < 0.05, INP < 200 ms.
- The hero headline is the LCP element: render it from the server, with fonts preloaded via next/font and `display: swap`.
- All images via `next/image` (AVIF/WebP, correct `sizes`, lazy below the fold, blur placeholders).
- Dynamically import heavy client code (background shader, command palette, cursor) with `ssr: false` after hydration.
- Initial JS on the home page ≤ 180 kB gzipped. No unused libraries.
- Animate only `transform` and `opacity`. Use `will-change` sparingly.

---

## 10. Accessibility

- WCAG 2.2 AA color contrast in **both** themes (verify the accent on its backgrounds; darken or lighten the accent for text use if needed).
- A "Skip to content" link, ARIA labels on icon buttons, `aria-pressed`/label on the theme toggle, and the form errors linked with `aria-describedby`.
- Respect `prefers-reduced-motion` everywhere (see sections 4 and 5).
- The cursor effect never hides the native focus or blocks clicks.

---

## 11. Project structure

```
src/
  app/
    layout.tsx            # fonts, ThemeProvider, metadata, JSON-LD, Lenis, cursor, background
    page.tsx              # home (all sections)
    work/[slug]/page.tsx  # case study pages
    not-found.tsx
    opengraph-image.tsx
    sitemap.ts  robots.ts  manifest.ts
    actions/contact.ts    # server action
  components/
    layout/   Nav, Footer, CommandPalette, ThemeToggle, ScrollProgress, Preloader
    sections/ Hero, About, Skills, SelectedWork, Projects, Experience, Certificates, Services, Contact
    ui/lightbox/ CertificateLightbox (zoom, pan, keyboard nav)
    ui/       Button, MagneticButton, Tag, Card, Marquee, SectionLabel, RevealText, Counter, Toast
    effects/  LiveBackground (shader + particles), Cursor, Grain, SmoothScroll
    emails/   ContactNotification, AutoReply
  lib/        github.ts (fetch + normalize + live-url detection + fallback), utils.ts, rate-limit.ts
  config/     site.ts (ALL personal content), case-studies.ts
  styles/     globals.css (tokens for both themes as CSS variables)
public/
  images/portrait.jpg  resume/Saif-Hashmi-Resume.pdf  projects/  certificates/  favicon.svg
```

---

## 12. Code quality

- TypeScript strict with no `any`. Typed GitHub API responses.
- Components are small and reusable.
- **Comment all code thoroughly so I can easily find and change any part of the site.** I am still learning, so the comments must make every file easy to navigate:
  - **File header comment** at the top of every file: what the file is, which section of the website it controls, and what I would edit here (e.g. `// HERO SECTION — the first screen visitors see. Edit the headline text in src/config/site.ts → hero.`).
  - **Clear section-divider comments** inside larger files, e.g. `/* ===================== PROJECT CARD — HOVER EFFECT ===================== */`, so I can search for them.
  - **Comment each major block of JSX** with which visible part of the page it renders (e.g. `{/* Live site button — only shows if the repo has a website */}`).
  - **Comment every function and hook:** what it does, its inputs, and what it returns.
  - **CSS / design tokens:** comment every variable group (colors, fonts, spacing, animation timing) and say what changing it affects (e.g. `/* Accent color in dark theme — changes links, buttons, cursor dot */`).
  - **Animations:** comment the timing, easing, and how to make each one faster, slower, or turn it off.
  - **`site.ts`:** comment every field explaining where it appears on the website.
  - **"HOW TO CHANGE" notes** for common edits (colors, fonts, text, adding a project, adding a certificate, changing the background animation).
  - Use the same section names in comments as on the website (HERO, ABOUT, SKILLS, SELECTED WORK, PROJECTS, EXPERIENCE, CERTIFICATES, SERVICES, CONTACT, FOOTER) so searching the codebase for a section name finds every related file.
  - Write the comments in simple, clear English.
- The README includes a **"Where to find what"** table that maps each visible part of the website to the exact file(s) that control it.
- All colors, spacing, radii, and durations come from design tokens (CSS variables). No hard-coded hex values in components.
- A `README.md` explaining: setup, env vars, how to edit content in `site.ts`, how to add a live link to a repo (set the "Website" field on GitHub), how to replace the resume/portrait, and how to deploy to Vercel and connect a custom domain.
- `.env.example` with every variable.

---

## 13. Things to avoid (these make portfolios look cheap)

- Generic purple-to-blue gradients, glassmorphism everywhere, emoji in headings
- Skill progress bars or percentages ("JavaScript 85%")
- Centered-everything layouts, stock photos, lorem ipsum in the final build (use clear `TODO_` placeholders instead)
- Bouncy/springy animations, autoplaying sound, scroll-jacking that fights the user
- Invented metrics, fake testimonials, or naming my employer
- A loader that is longer than 1.6 s or that appears on every visit

---

## 14. Build phases (follow in order and verify each)

1. **Foundation:** scaffold Next.js 15 + TS + Tailwind v4. Set up design tokens for both themes, fonts, `site.ts`, ThemeProvider with no flash, and the theme toggle with the View Transitions circular reveal.
2. **Layout shell:** nav, footer, smooth scroll, scroll progress, grain, custom cursor, command palette.
3. **Live background:** shader fog plus particles, theme-aware, with all performance rules.
4. **Sections:** Hero → About (profile picture treatment) → Skills → Selected Work → Projects (with the GitHub integration, live-link detection, filters, contribution graph, fallback) → Experience → Certificates (gallery + lightbox) → Services → Contact → Footer.
5. **Case study pages** and the 404 page.
6. **Contact backend:** server action, Resend, email templates, spam protection, all UI states.
7. **SEO:** metadata, OG images, JSON-LD, sitemap, robots, manifest, favicons.
8. **Polish pass:** motion timing, reduced-motion, keyboard nav, contrast in both themes, and testing at 1280/1440/1920/2560 plus mobile.
9. **Verification:** run `next build` with zero errors and warnings, then run Lighthouse (desktop and mobile) and fix anything below the budget in section 9. Report the final scores.
10. Write the README and `.env.example`, and list every `TODO_` placeholder I still need to fill.

When you finish, give me: a summary of what was built, the Lighthouse scores, the list of placeholders and files I need to provide (portrait, resume PDF, certificate images and details, LinkedIn, email, dates), and the exact steps to deploy on Vercel.
