# Saif Hashmi — Portfolio

Personal portfolio of **Saif Hashmi** — Frontend Developer · Automation & AI Builder, Lahore.

Built with **Next.js 15** (App Router), **TypeScript**, **Tailwind CSS v4**, **Motion**, **Lenis**, a small **WebGL** background (`ogl`), and **Resend** for the contact form. Two hand-designed themes: *Editorial Night* (dark) and *Swiss Paper* (light).

> **Almost everything you'll want to change lives in one file: [`src/config/site.ts`](src/config/site.ts).**
> Every field there has a comment saying where it appears on the site.

---

## Contents

1. [Run it on your computer](#1-run-it-on-your-computer)
2. [Environment variables](#2-environment-variables)
3. [Editing content](#3-editing-content)
4. [How to… (common changes)](#4-how-to-common-changes)
5. [Where to find what](#5-where-to-find-what)
6. [Contact form setup (Resend)](#6-contact-form-setup-resend)
7. [Deploy to Vercel + custom domain](#7-deploy-to-vercel--custom-domain)
8. [Placeholders still to fill in](#8-placeholders-still-to-fill-in)
9. [Notes & troubleshooting](#9-notes--troubleshooting)

---

## 1. Run it on your computer

You need **Node.js 18.18 or newer** (20 LTS recommended).

```bash
npm install                 # install dependencies (once)
cp .env.example .env.local  # create your local settings file, then fill it in
npm run dev                 # start the site at http://localhost:3000
```

| Command | What it does |
| --- | --- |
| `npm run dev` | Development server with live reload — http://localhost:3000 |
| `npm run build` | Production build (also refreshes the offline GitHub project list first) |
| `npm run start` | Serves the production build (run `build` first) |
| `npm run lint` | Checks code style/problems with ESLint |
| `npm run typecheck` | Checks TypeScript types |
| `npm run format` | Formats all files with Prettier |
| `npm run fetch:repos` | Re-downloads the offline project list (`src/data/fallback-repos.json`) |

---

## 2. Environment variables

Copy `.env.example` → `.env.local` for local development. On Vercel, add the same names under **Project → Settings → Environment Variables**. Never commit `.env.local`.

| Variable | Required? | What it's for |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | **Yes (production)** | Your live URL, e.g. `https://saifhashmi.dev` (no trailing slash). Used for SEO links, the sitemap, social preview images and the link in the auto-reply email. Without it, links point to `localhost`. |
| `RESEND_API_KEY` | For the contact form | API key from [resend.com/api-keys](https://resend.com/api-keys). |
| `CONTACT_TO_EMAIL` | For the contact form | The inbox that receives messages (can be private). |
| `CONTACT_FROM_EMAIL` | For the contact form | Sender shown on both emails, e.g. `Saif Hashmi <hello@yourdomain.com>`. The domain must be verified in Resend. |
| `GITHUB_TOKEN` | Optional | A GitHub token (no scopes needed). Raises the GitHub API limit from 60 to 5,000 requests/hour. |
| `NEXT_PUBLIC_GSC_VERIFICATION` | Optional | Google Search Console "HTML tag" code (just the `content="…"` value). |
| `UPSTASH_REDIS_REST_URL` / `UPSTASH_REDIS_REST_TOKEN` | Optional | Shares the contact-form rate limit (5 messages/hour per visitor) across all servers. Without them, an in-memory limit is used — fine for a personal site. |

---

## 3. Editing content

| What | File |
| --- | --- |
| Name, role, links, email, location, hero text, about text, skills, marquee, experience, coursework, certificates, achievements, services, contact text, footer text, SEO title/description | [`src/config/site.ts`](src/config/site.ts) |
| The 5 SELECTED WORK case studies (text, stack, diagram boxes) | [`src/config/case-studies.ts`](src/config/case-studies.ts) |
| Colors, fonts sizes, spacing, animation timing (design tokens, both themes) | [`src/styles/globals.css`](src/styles/globals.css) |
| Colors used in social preview images, icons and the manifest | [`src/config/brand.ts`](src/config/brand.ts) (keep in sync with `globals.css`) |

**Formatting tricks in `site.ts`:** in headlines, `*word*` makes a word *italic* and `**word**` gives it the accent color. Any value starting with `TODO_` is a placeholder — most of them are hidden automatically until you fill them in.

---

## 4. How to… (common changes)

### Replace your profile picture
1. Save a portrait (tall 4:5 crop works best, at least 1000 px tall) as **`public/images/portrait.jpg`**.
2. In `site.ts` → `about.portrait`, set **`hasPhoto: true`**.

It's used in ABOUT (with the duotone/hover effect), as the small round avatar in the HERO and CONTACT, in the social preview images and in Google's structured data.

### Replace your résumé
Save the PDF as **`public/resume/Saif-Hashmi-Resume.pdf`** (same name) and redeploy.
- The NAV "Resume", HERO "Download résumé" and ⌘K palette buttons then download it.
- `yoursite.com/resume` opens it in the browser.
- **While the file is missing**, all of these send visitors to the CONTACT section instead (no broken download).

To use a different file name, change `links.resume` and `links.resumeFileName` in `site.ts`.

### Add a live "Live site ↗" button to a GitHub project
Projects come straight from your public GitHub repos (refreshed every hour — no redeploy needed). The site finds a live link in this order:
1. **The repo's "Website" field on GitHub** (repo page → ⚙️ next to *About* → *Website*). ← easiest
2. GitHub Pages, if it's turned on for the repo.
3. A manual link in `site.ts` → `github.liveUrls`, e.g. `{ "my-app": "https://my-app.vercel.app" }`.

Other project settings in `site.ts` → `github`: `featuredRepos` (pin first, in order), `excludeRepos` (hide), `includeForks`.

### Give a project card a real screenshot
By default each card gets a generated, theme-aware cover. To use a screenshot, add **`public/projects/<repo-name>.png`** (or `.jpg` / `.webp`) — the name must match the GitHub repo name exactly.

### Add a certificate
1. Put the image in **`public/certificates/`**, e.g. `meta-frontend.jpg` (optional PDF next to it).
2. Copy the example object in `site.ts` → `certificates` and fill it in (`title`, `issuer`, `issueDate` as `"YYYY-MM"`, `verifyUrl`, `skills`, `category`, `featured`…).

The CERTIFICATES section and its nav link appear automatically once the list has at least one entry (in `npm run dev` you'll see sample cards while it's empty). Filter chips appear when there are more than 6 certificates spread over at least 3 categories. Each certificate is also added to Google's structured data.

### Add a case study
Copy an object in [`src/config/case-studies.ts`](src/config/case-studies.ts), give it a new `slug` (becomes `/work/<slug>`), and pick an `illustration`. Its page, social image and sitemap entry are generated automatically.

### Change colors
Edit the tokens at the top of [`src/styles/globals.css`](src/styles/globals.css) — one block for the dark theme, one for the light theme. Each variable says what it affects (e.g. `--accent` = links, buttons, cursor dot). Then mirror any change in [`src/config/brand.ts`](src/config/brand.ts) and [`src/components/emails/theme.ts`](src/components/emails/theme.ts) (those can't read CSS variables).

### Change fonts
Edit [`src/app/fonts.ts`](src/app/fonts.ts) (keep the same `variable` names). If you change the display serif, also replace the files in [`src/assets/og-fonts/`](src/assets/og-fonts/) used by the social preview images.

### Change or turn off the live background
- Colors/strength: `--bg-fog-*` and `--bg-particle*` tokens in `globals.css` (per theme).
- Fog speed/shape: [`shaders.ts`](src/components/effects/live-background/shaders.ts) (`CYCLE_SECONDS`).
- Particle count/speed/cursor push: [`particles.ts`](src/components/effects/live-background/particles.ts).
- Turn it off: remove `<LiveBackground />` from [`ClientEffects.tsx`](src/components/layout/ClientEffects.tsx).

### Turn off the intro preloader
Set `PRELOADER_ENABLED = false` in [`src/components/layout/HeadScript.tsx`](src/components/layout/HeadScript.tsx).

### Make an animation faster/slower
Global timings are the `--dur-*` and `--ease-*` tokens in `globals.css`. Individual animations have a comment next to them explaining how to change or disable them.

---

## 5. Where to find what

Search the codebase for a section name in CAPITALS (e.g. `PROJECTS`) to find every related file.

| On the website | File(s) |
| --- | --- |
| **Whole-page shell** (fonts, theme, SEO tags, nav, footer, background) | `src/app/layout.tsx` |
| **Home page** (section order) | `src/app/page.tsx` |
| **NAV** bar + mobile menu | `src/components/layout/Nav.tsx` |
| Theme toggle (sun ↔ moon, circular reveal, `T` key) | `src/components/layout/ThemeToggle.tsx` (+ `.module.css`), `src/lib/theme-transition.ts` |
| ⌘K / Ctrl+K command palette | `src/components/layout/CommandPalette.tsx` |
| Scroll progress line | `src/components/layout/ScrollProgress.tsx` |
| Intro preloader | `src/components/layout/Preloader.tsx`, `HeadScript.tsx` |
| Page transitions | `src/components/layout/PageTransitions.tsx`, `TransitionLink.tsx` |
| Live background (fog + particles) | `src/components/effects/live-background/` |
| Custom cursor | `src/components/effects/Cursor.tsx` (+ `.module.css`) |
| Film grain | `src/components/effects/Grain.tsx` |
| Smooth scrolling (Lenis) | `src/components/effects/SmoothScroll.tsx` |
| Scroll reveal animations | `src/components/effects/RevealObserver.tsx` + `globals.css` |
| **HERO** | `src/components/sections/Hero.tsx` |
| **ABOUT** (portrait, stats, "Currently") | `src/components/sections/about/` |
| **SKILLS** bento grid | `src/components/sections/skills/` |
| Technology marquee | `src/components/ui/Marquee.tsx` |
| **SELECTED WORK** list | `src/components/sections/SelectedWork.tsx` |
| Case study pages (`/work/…`) | `src/app/work/[slug]/page.tsx`, `src/components/work/` |
| **PROJECTS** (GitHub cards, filters, search) | `src/components/sections/projects/`, `src/lib/github.ts` |
| GitHub contribution heatmap | `src/components/sections/projects/ContributionGraph.tsx` |
| **EXPERIENCE** timeline | `src/components/sections/experience/` |
| **CERTIFICATES** gallery + lightbox | `src/components/sections/certificates/`, `src/components/ui/lightbox/` |
| **SERVICES** | `src/components/sections/Services.tsx` |
| **CONTACT** section + form | `src/components/sections/contact/` |
| Contact form server code (spam checks, sending) | `src/app/actions/contact.ts`, `src/lib/rate-limit.ts`, `src/lib/contact-schema.ts` |
| Contact emails (notification + auto-reply) | `src/components/emails/` |
| **FOOTER** | `src/components/layout/Footer.tsx`, `FooterClient.tsx` |
| 404 page | `src/app/not-found.tsx` |
| `/resume` link | `src/app/resume/route.ts`, `src/lib/resume.ts` |
| Social preview images | `src/app/opengraph-image.tsx`, `src/app/work/[slug]/opengraph-image.tsx`, `src/lib/og.tsx` |
| Favicon / app icons / manifest | `src/app/icon.svg`, `apple-icon.tsx`, `pwa-icon/`, `manifest.ts` |
| Google structured data (JSON-LD) | `src/lib/structured-data.ts` |
| Sitemap / robots.txt | `src/app/sitemap.ts`, `src/app/robots.ts` |
| Buttons, tags, section labels, toasts… | `src/components/ui/` |
| Design tokens (both themes) | `src/styles/globals.css` |

---

## 6. Contact form setup (Resend)

The form validates input, blocks spam (hidden honeypot field, 3-second minimum, 5 messages/hour per visitor) and sends two emails: one to you (hit *Reply* to answer the visitor) and an auto-reply to the visitor. Until it's configured, the form shows a friendly error with an "email me directly" link.

1. Create a free account at [resend.com](https://resend.com).
2. **Domains → Add domain** → add your domain and create the DNS records it shows (at your domain registrar). Wait until it says *Verified*.
3. **API Keys → Create API key** (sending access is enough).
4. Set these on Vercel (and in `.env.local` to test locally):
   - `RESEND_API_KEY` = the key
   - `CONTACT_TO_EMAIL` = where you want to receive messages
   - `CONTACT_FROM_EMAIL` = e.g. `Saif Hashmi <hello@yourdomain.com>` (must use the verified domain)
5. Redeploy and send yourself a test message (wait 3+ seconds before pressing *Send*).

> Without a verified domain, Resend's test sender only delivers to your own Resend account email — you'd get the notification, but visitors wouldn't get the auto-reply.

---

## 7. Deploy to Vercel + custom domain

1. **Put the code on GitHub** — create an empty repository on github.com (e.g. `portfolio`), then:
   ```bash
   git remote add origin https://github.com/Saif-Hashmi/portfolio.git
   git push -u origin main
   ```
2. Go to [vercel.com](https://vercel.com) → sign in with GitHub → **Add New → Project** → import the repo. Vercel detects Next.js automatically; keep the default settings.
3. Before (or after) the first deploy, open **Settings → Environment Variables** and add the variables from [section 2](#2-environment-variables). At minimum set `NEXT_PUBLIC_SITE_URL`.
4. **Deploy.** You'll get a URL like `https://portfolio-xyz.vercel.app`.
5. **Custom domain:** **Settings → Domains** → add your domain → create the DNS records Vercel shows at your registrar (usually an `A` record for the root and a `CNAME` for `www`). HTTPS is set up automatically.
6. Set `NEXT_PUBLIC_SITE_URL` to the final address (e.g. `https://saifhashmi.dev`) and **redeploy** (Deployments → ⋯ → Redeploy), so SEO links and preview images use it.
7. Optional: add the site in [Google Search Console](https://search.google.com/search-console), paste the verification code into `NEXT_PUBLIC_GSC_VERIFICATION`, redeploy, then submit `https://yourdomain/sitemap.xml`.

Every `git push` to `main` redeploys automatically. New GitHub repos show up in PROJECTS within an hour without a redeploy.

---

## 8. Placeholders still to fill in

| # | What | Where |
| --- | --- | --- |
| 1 | Your public email | `site.ts` → `links.email` (`TODO_EMAIL`) |
| 2 | LinkedIn profile URL | `site.ts` → `links.linkedin` (`TODO_LINKEDIN_URL`) |
| 3 | Portrait photo | `public/images/portrait.jpg`, then `about.portrait.hasPhoto: true` (`TODO_PORTRAIT`) |
| 4 | Résumé PDF | `public/resume/Saif-Hashmi-Resume.pdf` |
| 5 | Job start date | `site.ts` → `experience[0].start` (`TODO_START_DATE`, e.g. `"Jun 2025"`) |
| 6 | University start / graduation years | `site.ts` → `experience[1].start` / `.end` (`TODO_START_YEAR`, `TODO_GRAD_YEAR`) |
| 7 | Year you started coding (for the stat strip) | `site.ts` → `about.startedCodingYear` (`TODO_START_CODING_YEAR`) |
| 8 | What you're reading ("Currently" card) | `site.ts` → `about.currently.reading` (`TODO_CURRENTLY_READING`, hidden until filled) |
| 9 | Certificates (images + details) | `public/certificates/` + `site.ts` → `certificates` (`TODO_CERTIFICATES`) |
| 10 | Achievements (optional) | `site.ts` → `achievements` (`TODO_ACHIEVEMENTS`) |
| 11 | **Configure Resend (API key + verified domain)** | [Section 6](#6-contact-form-setup-resend) |
| 12 | Live site URL | `NEXT_PUBLIC_SITE_URL` on Vercel |

---

## 9. Notes & troubleshooting

- **Performance:** last measured with Lighthouse (median of 3 runs): desktop 99, mobile 91; Accessibility, Best Practices and SEO 100. Home page JavaScript ≈ 155 kB (gzipped).
- **Building on Windows:** Next.js 15.5 has a path bug on Windows that skips the font `<link rel="preload">` tags in local builds, so a local Lighthouse run may show a small layout shift from fonts loading late. Vercel builds on Linux and isn't affected.
- **`next.config.ts` alias:** `motion/react` is pointed at `framer-motion` (the same library) so unused animation code isn't shipped. It's safe to remove if a future Motion release fixes its entry file.
- **GitHub rate limit:** without `GITHUB_TOKEN`, GitHub allows 60 requests/hour. If it's ever exceeded, PROJECTS shows the saved copy from `src/data/fallback-repos.json` (refreshed on every build).
- **Reduced motion:** visitors with "reduce motion" turned on get no preloader, no smooth scrolling and a still background — this is intentional.
