/**
 * ============================================================================
 * SITE CONFIG — ALL PERSONAL CONTENT FOR THE WEBSITE LIVES HERE.
 * ============================================================================
 *
 * Edit this file to change any text, link, list or setting on the website.
 * You should NOT need to touch any component to update your content.
 *
 * Every field has a comment saying WHERE it shows up on the site.
 * Anything starting with "TODO_" is a placeholder you still need to fill in.
 * Placeholders are automatically hidden where possible (e.g. the LinkedIn icon
 * disappears while `links.linkedin` is still "TODO_LINKEDIN_URL").
 *
 * Search tips: the section names used here (HERO, ABOUT, SKILLS, SELECTED WORK,
 * PROJECTS, EXPERIENCE, CERTIFICATES, SERVICES, CONTACT, FOOTER) are the same
 * names used in the component files, so searching for one finds everything.
 *
 * The case studies (SELECTED WORK) live in
 * src/config/case-studies.ts because they are long.
 * ============================================================================
 */

import { caseStudies } from "./case-studies";

/* ============================================================================
   TYPES — describe the shape of the content below. You normally don't need to
   edit these unless you add a brand-new kind of field.
   ============================================================================ */

/** A tech item with an optional simple-icons slug (for its logo). */
export type TechItem = {
  /** Name shown on the site, e.g. "Next.js". */
  name: string;
  /** Logo: a simple-icons slug (see https://simpleicons.org, e.g. "react"),
   *  or "lucide:<name>" for brands simple-icons no longer has (e.g. "lucide:cloud").
   *  Leave empty to show the first letter instead. */
  icon?: string;
};

/** One tile of the SKILLS bento grid. */
export type SkillCategory = {
  title: string;
  /** One line: "how I use it". */
  blurb: string;
  items: TechItem[];
};

export type ExperienceItem = {
  kind: "work" | "education";
  role: string;
  org: string;
  location?: string;
  start: string;
  end: string;
  summary: string;
  bullets: string[];
  tags: string[];
};

export type Certificate = {
  /** Used in the URL-safe image name: /public/certificates/{slug}.jpg */
  slug: string;
  title: string;
  /** e.g. "Coursera", "Google", "Meta", "freeCodeCamp", "UMT" */
  issuer: string;
  /** "YYYY-MM" — shown as "MAR 2025" */
  issueDate: string;
  credentialId?: string;
  verifyUrl?: string;
  /** Path inside /public, e.g. "/certificates/meta-frontend.jpg" */
  image: string;
  /** Optional PDF in /public, e.g. "/certificates/meta-frontend.pdf" */
  pdf?: string;
  skills: string[];
  /** Used for the filter chips (only shown when there are > 6 certificates). */
  category: "Web Development" | "AI & ML" | "Automation" | "Academic" | "Other";
  /** Featured certificates are shown first. */
  featured: boolean;
};

export type Achievement = {
  year: string;
  title: string;
  description: string;
};

export type Service = {
  title: string;
  description: string;
  points: string[];
};

/* ============================================================================
   HELPERS
   ============================================================================ */

/**
 * Returns true when a config value is actually filled in.
 * Input: any string (or undefined). Output: false if empty or still "TODO_...".
 * Used by components to hide things like the LinkedIn icon until you add it.
 */
export function isSet(value: string | undefined | null): value is string {
  return typeof value === "string" && value.trim() !== "" && !value.startsWith("TODO_");
}

/* ============================================================================
   THE CONTENT
   ============================================================================ */

export const site = {
  /* --------------------------------------------------------------------------
     IDENTITY — used in the NAV, FOOTER, page titles, SEO and OG images.
     -------------------------------------------------------------------------- */
  /** Full legal name — used in SEO structured data (JSON-LD "alternateName"). */
  fullName: "Saif Ur Rehman Hashmi",
  /** The name shown everywhere on the site. */
  name: "Saif Hashmi",
  /** Monogram letters — NAV logo, favicon, preloader. */
  initials: "SH",
  /** Role line — under your name in the NAV/command palette, SEO jobTitle. */
  role: "Frontend Developer · Automation & AI Builder",
  /** Short job title for structured data (Google). */
  jobTitle: "Frontend Developer & Automation Builder",

  /**
   * Public URL of the deployed site. Comes from the NEXT_PUBLIC_SITE_URL env var
   * (set it in Vercel). Used for canonical URLs, sitemap and OG images.
   */
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",

  /* --------------------------------------------------------------------------
     SEO — default <title> and meta description (Google search results).
     -------------------------------------------------------------------------- */
  seo: {
    /** Title of the home page in Google/browser tab. */
    defaultTitle: "Saif Hashmi — Frontend Developer & Automation Builder | Lahore",
    /** Template for other pages: "%s" is replaced by the page title. */
    titleTemplate: "%s — Saif Hashmi",
    /** ~155 characters, with keywords. Shown under the title in Google. */
    description:
      "Saif Hashmi — frontend developer in Lahore building React & Next.js web apps, internal dashboards, n8n automation and AI agents. Portfolio, projects & contact.",
    keywords: [
      "frontend developer Lahore",
      "React developer",
      "Next.js developer",
      "n8n automation",
      "AI agents",
      "workflow automation",
      "internal dashboards",
      "portfolio",
      "Saif Hashmi",
    ],
  },

  /* --------------------------------------------------------------------------
     LOCATION — HERO bottom row, ABOUT badge, CONTACT, FOOTER (live clock).
     -------------------------------------------------------------------------- */
  location: {
    city: "Lahore",
    country: "Pakistan",
    /** Short form shown in mono labels: "Lahore, PK". */
    short: "Lahore, PK",
    /** IANA time zone used for the live local time. */
    timeZone: "Asia/Karachi",
  },

  /* --------------------------------------------------------------------------
     LINKS — social icons (HERO, CONTACT, FOOTER), command palette, SEO sameAs.
     -------------------------------------------------------------------------- */
  links: {
    githubUsername: "Saif-Hashmi",
    github: "https://github.com/Saif-Hashmi",
    /** TODO: paste your LinkedIn profile URL. The icon is hidden until you do. */
    linkedin: "https://www.linkedin.com/in/saif-ur-rehman-hashmi/",
    /** TODO: your public email. Shown in CONTACT, used by "Copy email". */
    email: "hashmisaif9@gmail.com",
    /** The résumé PDF in /public/resume. NAV "Resume ↓" and HERO button. */
    resume: "/resume/Saif-Hashmi-Resume.pdf",
    /** File name the browser uses when downloading the résumé. */
    resumeFileName: "Saif-Hashmi-Resume.pdf",
  },

  /* --------------------------------------------------------------------------
     NAVIGATION — the links in the top NAV, mobile menu, ⌘K palette and FOOTER.
     `id` must match the section's id on the home page.
     (CERTIFICATES is hidden automatically in production while the
     certificates list is empty; in `npm run dev` it's always shown.)
     -------------------------------------------------------------------------- */
  nav: [
    { id: "about", label: "About" },
    { id: "work", label: "Work" },
    { id: "projects", label: "Projects" },
    { id: "experience", label: "Experience" },
    { id: "certificates", label: "Certificates" },
    { id: "contact", label: "Contact" },
  ],

  /* --------------------------------------------------------------------------
     HERO — the first screen visitors see.
     -------------------------------------------------------------------------- */
  hero: {
    /** Status pill next to your avatar. Set `available: false` to hide the green dot. */
    status: {
      available: true,
      text: "Available for internships & freelance — 2026",
    },
    /**
     * The big headline, one string per line (3 lines).
     * Formatting:  *word*  → italic serif
     *              **phrase** → accent color (use on ONE phrase only)
     */
    headline: ["Saif Hashmi — I design", "& build **elegant interfaces**", "and the *automations* behind them."],
    /** One sentence under the headline. */
    subheadline:
      "Frontend developer and CS student from Lahore, building web apps, internal dashboards, and AI-powered n8n workflows.",
    /** Button labels. */
    primaryCta: "View my work",
    secondaryCta: "Download résumé",
  },

  /* --------------------------------------------------------------------------
     ABOUT — portrait + 3 paragraphs + stats + "Currently" card.
     -------------------------------------------------------------------------- */
  about: {
    /** Small heading above the paragraphs. Same *italic* formatting as the hero. */
    heading: "Interfaces that feel *calm*, tools that quietly *work*.",
    /** The three paragraphs, first person. */
    paragraphs: [
      "I'm Saif — a BSCS student in my 5th semester at the University of Management & Technology in Lahore.",
      "As a student, I enjoy building dashboards, small tools and polished interfaces, and turning messy problems into screens that feel clear and calm. I care about the details most people skip — spacing, motion, and the moment an interface stops getting in the way.",
      "Lately I'm going deeper into React and modern frontend, and into AI agents with n8n — automations that take busywork off people's plates. I'm open to internships, junior roles, freelance work and good collaborations.",
    ],
    /**
     * Portrait. Put your photo at /public/images/portrait.jpg and set
     * `hasPhoto: true`. While false, a tasteful placeholder silhouette is shown.
     */
    portrait: {
      src: "/images/portrait.jpg",
      /** Square face crop for the small round avatars (HERO, CONTACT, OG image). */
      avatarSrc: "/images/avatar.jpg",
      alt: "Portrait of Saif Hashmi",
      hasPhoto: true, // TODO_PORTRAIT: set to true after adding portrait.jpg
    },
    /**
     * STAT STRIP numbers. No invented numbers:
     *  - "projects on GitHub" is fetched live from the GitHub API.
     *  - "years coding" is computed from `startedCodingYear` (hidden while null).
     *  - "technologies" is counted from the SKILLS lists below.
     */
    startedCodingYear: 2022 as number | null, // TODO_START_CODING_YEAR, e.g. 2022
    /** "Currently" card. */
    currently: {
      learning: "React & modern frontend · AI agents with n8n",
      building: "University projects & this portfolio",
      reading: "TODO_CURRENTLY_READING", // hidden until filled
    },
  },

  /* --------------------------------------------------------------------------
     SKILLS — the bento grid tiles (6 tiles; their widths follow an
     asymmetric pattern set in src/components/sections/Skills.tsx).
     Icons are simple-icons slugs, or "lucide:<name>".
     -------------------------------------------------------------------------- */
  skills: [
    {
      title: "Languages",
      blurb: "C++ and C for fundamentals and DSA, Python and JavaScript for everything else.",
      items: [
        { name: "C++", icon: "cplusplus" },
        { name: "C", icon: "c" },
        { name: "Python", icon: "python" },
        { name: "JavaScript", icon: "javascript" },
        { name: "HTML5", icon: "html5" },
        { name: "CSS3", icon: "css" },
      ],
    },
    {
      title: "Frontend",
      blurb: "Responsive, accessible interfaces — currently going deep on React.",
      items: [
        { name: "React", icon: "react" },
        { name: "Next.js", icon: "nextdotjs" },
        { name: "Tailwind CSS", icon: "tailwindcss" },
        { name: "Vanilla JS", icon: "javascript" },
      ],
    },
    {
      title: "Backend",
      blurb: "Small, dependable services that feed real-time dashboards.",
      items: [
        { name: "Node.js", icon: "nodedotjs" },
        { name: "Express", icon: "express" },
        { name: "ASP.NET Core", icon: "dotnet" },
        { name: "REST APIs", icon: "openapiinitiative" },
      ],
    },
    {
      title: "Automation & AI",
      blurb: "n8n workflows and AI agents that take busywork off people's plates.",
      items: [
        { name: "n8n", icon: "n8n" },
        { name: "AI Agents", icon: "lucide:bot" },
        { name: "Webhooks", icon: "lucide:webhook" },
      ],
    },
    {
      title: "Databases",
      blurb: "Relational modelling and the queries behind the dashboards.",
      items: [{ name: "MySQL", icon: "mysql" }],
    },
    {
      title: "Cloud & Tools",
      blurb: "Azure Storage monitoring, version control and shipping.",
      items: [
        { name: "Azure", icon: "lucide:cloud" },
        { name: "Git", icon: "git" },
        { name: "GitHub", icon: "github" },
        { name: "Vercel", icon: "vercel" },
      ],
    },
  ] satisfies SkillCategory[],

  /** Technologies in the big scrolling MARQUEE between sections. */
  marquee: [
    "React",
    "Next.js",
    "TypeScript",
    "Node.js",
    "n8n",
    "AI Agents",
    "ASP.NET Core",
    "Azure",
    "MySQL",
    "Python",
    "C++",
    "REST APIs",
  ],

  /* --------------------------------------------------------------------------
     PROJECTS — GitHub settings. Repos are fetched live from GitHub.
     -------------------------------------------------------------------------- */
  github: {
    /** Show forked repos too? */
    includeForks: false,
    /** Repo names to never show. (Your profile README repo is always hidden.) */
    excludeRepos: [] as string[],
    /** Repo names to pin first, in this order. */
    featuredRepos: [] as string[],
    /**
     * Manual "Live site ↗" links, used only when GitHub has no "Website"
     * field and no GitHub Pages. Example: { "my-app": "https://my-app.vercel.app" }
     */
    liveUrls: {} as Record<string, string>,
    /**
     * Project card covers. By default each card gets a generated, theme-aware
     * cover. To use a real screenshot instead, just add
     * /public/projects/<repo-name>.png (or .jpg / .webp) — it's picked up
     * automatically. This map is only needed for a different file name/path,
     * e.g. { "my-app": "/projects/my-app-cover.jpg" }.
     */
    previewImages: {} as Record<string, string>,
    /** How many project cards are shown before "Show all N projects". */
    initialCount: 6,
  },

  /* --------------------------------------------------------------------------
     EXPERIENCE — the timeline.
     -------------------------------------------------------------------------- */
  experience: [
    {
      kind: "education",
      role: "BSCS — Bachelor in Computer Science",
      org: "University of Management & Technology (UMT)",
      location: "Lahore",
      start: "2024",
      end: "2028",
      summary: "Currently in the 5th semester.",
      bullets: [],
      tags: [],
    },
  ] as ExperienceItem[],

  /** Relevant coursework shown under the BSCS entry. */
  coursework: [
    "Data Structures & Algorithms",
    "Object-Oriented Programming",
    "Database Systems",
    "Operating Systems",
    "Computer Networks",
    "Software Engineering",
  ],

  /* --------------------------------------------------------------------------
     CERTIFICATES — the gallery. Add one object per certificate.
     If this list is empty, the whole section AND its nav link are hidden.

     Example (copy, fill in, and put the image in /public/certificates/):
     {
       slug: "meta-frontend",
       title: "Meta Front-End Developer",
       issuer: "Meta",
       issueDate: "2025-03",
       credentialId: "ABC123",
       verifyUrl: "https://coursera.org/verify/ABC123",
       image: "/certificates/meta-frontend.jpg",
       pdf: "/certificates/meta-frontend.pdf",
       skills: ["React", "JavaScript"],
       category: "Web Development",
       featured: true,
     },
     -------------------------------------------------------------------------- */
  certificates: [
    {
      slug: "ibm-html-css-js",
      title: "Introduction to HTML, CSS, & JavaScript",
      issuer: "IBM · Coursera",
      issueDate: "2025-06",
      credentialId: "ZFQ7GSYNN1M3",
      verifyUrl: "https://coursera.org/verify/ZFQ7GSYNN1M3",
      image: "/certificates/ibm-html-css-js.jpg",
      pdf: "/certificates/ibm-html-css-js.pdf",
      skills: ["HTML5", "CSS3", "JavaScript", "Web Development"],
      category: "Web Development",
      featured: true,
    },
    {
      slug: "ai-for-everyone",
      title: "AI For Everyone",
      issuer: "DeepLearning.AI · Coursera",
      issueDate: "2025-06",
      credentialId: "3VZH9KS71P9B",
      verifyUrl: "https://coursera.org/verify/3VZH9KS71P9B",
      image: "/certificates/ai-for-everyone.jpg",
      pdf: "/certificates/ai-for-everyone.pdf",
      skills: ["AI Fundamentals", "Machine Learning Concepts", "AI Strategy"],
      category: "AI & ML",
      featured: true,
    },
  ] as Certificate[], // TODO_CERTIFICATES

  /** ACHIEVEMENTS strip under the certificates (optional; hidden if empty). */
  achievements: [] as Achievement[], // TODO_ACHIEVEMENTS (hackathons, dean's list…)

  /* --------------------------------------------------------------------------
     SERVICES — "What I can do for you" cards (freelance).
     -------------------------------------------------------------------------- */
  services: [
    {
      title: "Frontend Development",
      description: "Fast, responsive, pixel-perfect interfaces in React and Next.js.",
      points: ["React / Next.js", "Responsive & accessible", "Motion that feels considered"],
    },
    {
      title: "Workflow Automation with n8n",
      description: "AI agents and integrations that automate the busywork in your business.",
      points: ["AI agents", "App-to-app integrations", "Business process automation"],
    },
    {
      title: "Internal Dashboards & Tools",
      description: "Real-time dashboards your team actually looks at — on desks or wall TVs.",
      points: ["Live status walls", "Monitoring & alerts", "Search & reporting tools"],
    },
    {
      title: "API Integrations",
      description: "Connecting the services you already use with clean, reliable REST glue.",
      points: ["REST APIs", "Webhooks", "Data syncing"],
    },
  ] satisfies Service[],

  /* --------------------------------------------------------------------------
     CONTACT — the contact section and form.
     -------------------------------------------------------------------------- */
  contact: {
    /** The big serif line. **word** = accent color. */
    heading: "Let's build something **remarkable**.",
    replyTime: "Typical reply: within 24 h",
    /** Options in the "Subject" dropdown. */
    subjects: ["Internship", "Freelance", "Collaboration", "Just saying hi"],
  },

  /* --------------------------------------------------------------------------
     FOOTER
     -------------------------------------------------------------------------- */
  footer: {
    /**
     * Extra links in the FOOTER "Index" that aren't in the top NAV.
     * `before` = the id of the link it should appear in front of.
     */
    extraLinks: [{ id: "services", label: "Services", before: "contact" }],
    credit: "Designed & built by Saif Hashmi",
    builtWith: "Built with Next.js · Hosted on Vercel",
  },
};

export type Site = typeof site;

/**
 * Is the CERTIFICATES section shown?
 * Yes when you have certificates — and always in development (`npm run dev`),
 * where sample cards are shown so you can preview the gallery.
 * In production with an empty list, the section and its links are hidden.
 */
export function showCertificates(): boolean {
  return site.certificates.length > 0 || process.env.NODE_ENV === "development";
}

/**
 * Is the SELECTED WORK section shown?
 * Yes only when src/config/case-studies.ts has at least one case study.
 * While it's empty, the section, its links and the /work pages are hidden.
 */
export function showSelectedWork(): boolean {
  return caseStudies.length > 0;
}

/**
 * The NAV links that should actually be shown (top bar, mobile menu, ⌘K palette).
 * "Certificates" is included whenever the CERTIFICATES section is shown,
 * "Work" whenever the SELECTED WORK section is shown.
 * @returns array of { id, label }
 */
export function getNavItems(): { id: string; label: string }[] {
  return site.nav.filter(
    (item) => (item.id !== "certificates" || showCertificates()) && (item.id !== "work" || showSelectedWork()),
  );
}

/**
 * The links in the FOOTER "Index": the NAV links plus extra sections that
 * aren't in the top bar (site.footer.extraLinks), kept in page order.
 * @returns array of { id, label }
 */
export function getFooterItems(): { id: string; label: string }[] {
  const items = [...getNavItems()];
  for (const extra of site.footer.extraLinks) {
    const before = items.findIndex((item) => item.id === extra.before);
    const link = { id: extra.id, label: extra.label };
    if (before === -1) items.push(link);
    else items.splice(before, 0, link);
  }
  return items;
}
