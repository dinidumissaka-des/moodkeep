/**
 * Single source of truth for brand, copy and asset paths.
 * Rebrand the whole page by editing this file only.
 *
 * Copy is written to roughly match the line lengths of the reference
 * layout so wraps land in similar places.
 */

export const site = {
  name: "Moodkeep",
  domain: "moodkeep.app",
  tagline: "One workspace for everything you find.",
  email: "hi@moodkeep.app",
  handle: "@moodkeephq",
  copyright: `Moodkeep © ${2026}`,
  footerBadge: "Independently made",
};

export const nav = {
  links: [
    { label: "Explore", href: "#", hideOnMobile: false },
    { label: "Membership", href: "#membership", hideOnMobile: true },
  ],
  toolsLabel: "Tools",
  tools: [
    { icon: "frame", title: "Canvas", description: "Moodboards assembled from your saves", external: false },
    { icon: "plug", title: "MCP", description: "Your collection inside every AI tool", external: true },
    { icon: "puzzle", title: "Extension", description: "Keep any page, block or image, or capture an interaction", external: false },
    { icon: "scan", title: "Analyze", description: "Unpack the tech behind any website", external: true },
  ],
  submit: "Submit",
  login: "Log In",
};

export const hero = {
  // `pixel` words are rendered in the pixel display face
  titleLine1: ["Build your ", { pixel: "creative" }] as const,
  titleLine2: "knowledge base.",
  body: "Every site, screenshot, interaction, file, and thought you keep turns into searchable, reusable knowledge for your creative practice.",
  primaryCta: "Sign Up",
  secondaryCta: "Explore",
  landscape: "/placeholders/hero-landscape.jpg",
  windowTitle: "moodkeep.app",
  phases: {
    welcome: "Welcome to",
    brand: "Moodkeep",
    platformFor: "the platform for",
    developers: "developers",
    designers: "designers",
    creativesBefore: "and ",
    creativesPixel: "all creatives",
    creativesAfter: " who refuse\nto pick just one lane!",
    problem: "We all have the same problem...",
  },
};

export const problem = {
  headline: "Inspiration for design is detached\nfrom the real work.",
  followUp: "Let's fix that.",
  folderTitle: "Your Workspace",
  folderCount: (n: number) => `${n} items organized`,
};

export const benefits = [
  {
    icon: "network",
    title: "Stay organized across projects",
    body: "Give every client their own space for files, links, and notes.",
  },
  {
    icon: "code",
    title: "Smarter inspiration browsing",
    body: "Curated sites with technical context, not only screenshots.",
  },
  {
    icon: "arrow",
    title: "Polished delivery",
    body: "Send one link to clients or teammates instead of 5 scattered folders.",
  },
];

export type Feature = {
  id: string;
  title: string;
  paragraphs: string[];
  cta?: string;
  mediaSide: "left" | "right";
  demo: "canvas" | "gallery" | "elements" | "save" | "extension" | "editor" | "folders";
  caption: string;
};

export const featuresTop: Feature[] = [
  {
    id: "canvas",
    title: "Turn your ideas and references into moodboards.",
    paragraphs: [
      "Drop the sites, UI shots, clips and files you've collected onto an endless canvas. Cluster them, name the clusters, jot notes and draw links between them. Build a direction people can look at instead of read about.",
      "Everything you place is sorted and filed automatically next to your canvas. Your boards aren't just pretty collages either. They turn into searchable knowledge you can return to later.",
    ],
    cta: "See Canvas",
    mediaSide: "right",
    demo: "canvas",
    caption: "Arrange it all on one board.",
  },
  {
    id: "gallery",
    title: "Design inspiration, and how it was made.",
    paragraphs: [
      "We don't only hand you screenshots to flick past. We show what counts: Is it Next.js or Astro? Framer Motion or GSAP? Which fonts? Which CMS? Who made it?",
      "Browse hand-picked sites with build notes — the engineering choices and design choices, the reasoning behind the work. Add your own notes. Pick up something you can use on your next project.",
    ],
    cta: "Explore Gallery",
    mediaSide: "left",
    demo: "gallery",
    caption: "Every gallery site ships with its recipe.",
  },
  {
    id: "elements",
    title: "Inspiration you can search, not only scroll.",
    paragraphs: [
      "Animations, transitions, UI sections and visual branding from live websites — curated and credited to makers.",
      "Each piece is filed by UI pattern and named by technique, so you can find it by describing it: “dark hero section”, “scroll reveal”, “bento grid”, “sticky nav”.",
      "Keep any of it in your library or a moodboard — or let your AI agent pull references from it while it works.",
    ],
    cta: "Explore elements",
    mediaSide: "right",
    demo: "elements",
    caption: "Over ten thousand elements, ready to browse",
  },
  {
    id: "save",
    title: "A saving system built for creative people.",
    paragraphs: [
      "Upload assets and files, keep links, grab a section from any page — each with a rich preview that shows exactly what you kept.",
      "Images, video, documents, references — everything grouped by project. Not another generic cloud drive.",
    ],
    mediaSide: "left",
    demo: "save",
    caption: "Keep a link, drop in a file,",
  },
  {
    id: "extension",
    title: "Save from any page, without ever leaving it.",
    paragraphs: [
      "Keep a site with its stack attached, right-click any link, image or video, grab a single section, or record an interaction — right from the tab you're on.",
      "Every save arrives in your workspace sorted and searchable, never as a bare bookmark.",
    ],
    cta: "See the extension",
    mediaSide: "right",
    demo: "extension",
    caption: "When a site deserves keeping,",
  },
];

export const featuresBottom: Feature[] = [
  {
    id: "pages",
    title: "Write where you make things.",
    paragraphs: [
      "Write proper documentation right inside your workspace. Case studies beside deliverables. Process notes beside the work they describe.",
      "Project briefs, to-dos, annotations, rich pages — all filed with the assets and files they belong to. One project. One place. Thinking and making, together at last.",
    ],
    mediaSide: "left",
    demo: "editor",
    caption: "Write briefs, notes",
  },
  {
    id: "sharing",
    title: "Private, team, client, or public. You decide.",
    paragraphs: [
      "Some work is just for you - experiments, rough ideas, things you're not ready to show. Keep it private.",
      "Make a workspace for each client. Invite your team, add guests for feedback, set who can edit vs. view. One tidy link to share.",
      "Ready for the world? Make it public. Your terms.",
    ],
    mediaSide: "right",
    demo: "folders",
    caption: "Folders begin as private,",
  },
];

export const story = {
  folders: [
    { title: "Brutalist pages", meta: "42 items 2d", file: "// brutalist.css", lines: [".hero {", "  border: 2px solid;", "  box-shadow: none;", "  border-radius: 0;", "}"] },
    { title: "Onboarding flows", meta: "33 items 5d", file: "// onboarding.tsx", lines: ["const steps = [", "  { title: 'Hi' },", "  { title: 'You' },", "];"] },
    { title: "Cookie modals", meta: "12 items 3w", file: "// cookies.tsx", lines: ["<aside role=dialog>", "  <p>Cookies?</p>", "  <button>OK</button>", "</aside>"] },
    { title: "Empty states", meta: "22 items 6d", file: "// empty.tsx", lines: ["<section>", "  <Icon name=box/>", "  <p>Nothing yet</p>", "</section>"] },
    { title: "Hero typography", meta: "41 items 1d", file: "// type.css", lines: [".display {", "  font-size: 8rem;", "  font-weight: 900;", "}"] },
    { title: "Pricing inspo", meta: "18 items 1w", file: "// pricing.tsx", lines: ["export Tier = () => (", "  <h3>Pro</h3>", "  <span>$29</span>", ")"] },
    { title: "404 pages", meta: "8 items 2w", file: "// not-found.tsx", lines: ["<main>", "  <h1>404</h1>", "  <p>Lost.</p>", "</main>"] },
    { title: "Loader animations", meta: "31 items 4d", file: "// loader.tsx", lines: ["<motion.div", "  animate={{r:360}}", "  repeat />"] },
    { title: "Footer styles", meta: "14 items 2w", file: "// footer.tsx", lines: ["<footer>", "  <nav>…</nav>", "</footer>"] },
    { title: "Sticky navs", meta: "26 items 5d", file: "// nav.tsx", lines: ["<header", "  class=sticky>", "  <Logo />", "</header>"] },
    { title: "Hero animations", meta: "27 items 3d", file: "// hero.tsx", lines: ["<motion.h1", "  initial={{y:40}}", "  animate={{y:0}}>"] },
    { title: "Mobile menus", meta: "15 items 1d", file: "// mobile-nav.tsx", lines: ["const [open, set]", "  = useState(0);", "<Drawer />"] },
    { title: "Form designs", meta: "19 items 1w", file: "// contact.tsx", lines: ["<form>", "  <input email/>", "  <button/>", "</form>"] },
    { title: "3D landings", meta: "9 items 1mo", file: "// scene.tsx", lines: ["<Canvas>", "  <mesh />", "</Canvas>"] },
    { title: "Color palettes", meta: "36 items 1w", file: "// tokens.css", lines: [":root {", "  --primary: …;", "  --accent: …;", "}"] },
  ],
  findTitle: "Saved. Now how do you find it?",
  searchLabel: "SEARCH ⌘K",
  searchQuery: "colorful photo gallery",
  searchBodyPixel: "Natural Search",
  searchBody: " finds your saves by meaning — not only keywords. Type it the way you remember it, in plain words.",
  watchVideo: "Watch video",
  result: {
    crumbs: ["Home", "sections", "Tilted photo stack with col…"],
    footer: ["ESC CLOSE", "← PREV", "NEXT →"],
    site: "studio-x.com ↗",
    savedTo: "Saved to: sections",
    tagsLabel: "CUSTOM TAGS",
    tagTyped: "#Gallery",
    titleLabel: "TITLE",
    title: "Tilted photo stack with colored borders and relaxed gallery feel",
    descLabel: "DESCRIPTION",
    desc: "Three rotated photo cards stacked on a clean white canvas with peach, magenta and pale-blue borders — gives the section a hand-placed, zine-like feel.",
  },
  tags: [
    { label: "#brutalist", x: 19, y: 15.8, size: "sm", bg: "#ad46fb", color: "#fff", rot: -4 },
    { label: "#hero", x: 78.8, y: 14, size: "xs", bg: "#f845fa", color: "#fff", rot: 8 },
    { label: "#3d", x: 5.7, y: 39.8, size: "base", bg: "transparent", color: "#57f0e2", rot: 10, outline: true },
    { label: "#fonts", x: 89.7, y: 33.9, size: "xs", bg: "transparent", color: "#eaf454", rot: -8, outline: true },
    { label: "#gradients", x: 13.9, y: 62.8, size: "sm", bg: "transparent", color: "#fbb591", rot: 4, outline: true },
    { label: "#minimal", x: 84.9, y: 54.7, size: "sm", bg: "rgb(240,143,203)", color: "#fff", rot: -5 },
    { label: "#scroll", x: 7.8, y: 79.2, size: "xs", bg: "transparent", color: "#f5e674", rot: -4, outline: true },
    { label: "#dark-mode", x: 91.5, y: 74.7, size: "sm", bg: "transparent", color: "#ad46fb", rot: -6, outline: true },
    { label: "#cards", x: 21.7, y: 85.9, size: "xs", bg: "#57f0e2", color: "#fff", rot: 2 },
    { label: "#bento", x: 77.7, y: 87.7, size: "base", bg: "transparent", color: "#f845fa", rot: -3, outline: true },
  ],

  tagsBodyBefore: "Or add your own. ",
  tagsBodyPixel: "Custom tags",
  tagsBodyAfter: " let you sort things the way your brain works — and they team up with Natural Search.",
  breakdownTitleA: "Keep inspiration",
  breakdownTitleB: "with the ",
  breakdownTitleAccent: "breakdown",
  breakdownTitleC: " attached.",
  breakdownBodyBefore: "We made an analyzer for designers and devs — it spots ",
  breakdownStack: ["Spline", "Lenis", "GSAP", "Three.js"],
  breakdownBodyAfter: " the entire modern stack, even the fonts you couldn't name at a glance.",
  analyzeLabel: "ANALYZE WEBSITE",
  analyzeUrl: "northwind.studio",
  analyzeHint: "Paste a link into the analyzer or tap the extension on any site — the breakdown happens on its own.",
  analysis: {
    label: "Analysis result",
    site: "northwind.studio",
    save: "Save to folder",
    rows: [
      { k: "FRAMEWORK", v: ["Next.js", "React"] },
      { k: "ANIMATION", v: ["GSAP", "Framer Motion", "Three.js"] },
      { k: "FONTS", v: ["Geist", "Inter", "Workbench"] },
    ],
    log: [
      "Detected Next.js via __NEXT_DATA__",
      "Detected GSAP in /js/main.min.js",
      "Detected Framer Motion via React props",
      "Detected Geist family via @font-face",
      "Detected Lenis smooth scroll",
      "Detected Three.js r160 (WebGL)",
      "Analysis complete · 2.4s",
    ],
  },
  analysisBodyBefore: "Now you can keep references with a full picture of what makes each site ",
  analysisBodyPixel: "shine",
  analysisBodyAfter: ". Not just another bookmark.",
  analysisCta: "See the analyzer",
  mcpTitleA: "At last, plug your",
  mcpTitleB: "workspace into your",
  mcpTitleAccent: "AI tools",
  mcpBodyBefore: "Everything in your workspace — ",
  mcpBodyPixel: ["websites", "sections", "images", "pages"],
  mcpBodyAfter: " — sits one MCP connection away from every AI tool you use.",
  mcpPrimary: "Start here",
  mcpSecondary: "How MCP works",
  mcpWindowTitle: "Assistant · moodkeep MCP",
  mcpPrompt: "pull every brutalist reference I've saved",
  mcpAssistant: "Assistant",
  mcpTool: "search_library(\"brutalist\")",
  mcpReply: "Found 3 matches across your library:",
  mcpResults: [
    "1. northwind.studio — website · 3d ago",
    "2. Raw grid hero — section · 1w ago",
    "3. concrete-type.png — image · 2w ago",
  ],
  mcpFollowup: "Want me to pull any of these into context?",
};

export const testimonials = {
  title: "Testimonials",
  items: [
    {
      quote: "“Wonderful tool for design inspiration and organisation, the care for small details is on another level.”",
      name: "Marta",
      role: "Head of Design at Fieldnote",
      initial: "M",
      links: 2,
    },
    {
      quote: "“I've been using this for about a month now and I really enjoy how it handles saving inspiration, code, and images. It helps me keep my work far more organised.”",
      name: "Jonah",
      role: "Creative Developer",
      initial: "J",
      links: 1,
    },
    {
      quote: "“As someone worn out from trying every new tool in this space and slow to sign up for yet another, this one finally earned a spot in my week.”",
      name: "Priya",
      role: "Product Founder",
      initial: "P",
      links: 1,
    },
    {
      quote: "“Seriously underrated. Every other app in this space feels bloated, while this one does a single job really well: it keeps everything I find tidy and easy to get back to.”",
      name: "Elliot",
      role: "Brand Designer",
      initial: "E",
      links: 1,
    },
  ],
};

export const pricing = {
  title: "Membership.",
  monthly: "Pay monthly",
  yearly: "Pay yearly",
  yearlyBadge: "Save up to 20%",
  popular: "Most popular",
  compare: "Compare all plans",
  preview: "Preview",
  plans: [
    {
      name: "Basic",
      description: "Everything you need to start your library.",
      monthly: "$3",
      yearly: "$3",
      unit: "/mo",
      cta: "Get Basic",
      highlight: false,
      features: [
        { b: "Natural Search", t: " across your entire workspace", preview: true },
        { b: "Smart Capture", t: ": clip one block of any page, and AI fills in title, description, tags and category", preview: true },
        { b: "Screen recordings", t: " of up to 60 seconds, with AI title, description, tags and category", preview: true },
        { b: "Unlimited canvases", t: ": endless moodboards, built from anything you kept", preview: true },
        { b: "Unlimited", t: " saves: websites, links and your own files up to 200 MB, including images, video, audio, fonts and PDFs" },
        { b: "Export", t: " your whole workspace anytime" },
        { b: "Unlimited", t: " analyses in app and via extension", preview: true },
        { b: "", t: "Browser extension (single + bulk save)" },
        { b: "Full access", t: " to the curated websites feed" },
        { b: "Unlimited", t: " workspaces, folders & tags" },
        { b: "Markdown editor", t: ": unlimited pages" },
        { b: "Public profile", t: " at moodkeep.app/creator/you: show public folders as a portfolio or a collection" },
        { b: "1 editor", t: " + unlimited viewers per workspace" },
        { b: "MCP", t: " for your AI tools: 500 calls a month" },
        { b: "1 GB", t: " of storage, with more available to buy" },
      ],
    },
    {
      name: "Individual",
      description: "For creatives who want the full curated UI library, unlimited MCP and extra room for their own work.",
      monthly: "$12",
      yearly: "$10",
      unit: "/mo",
      cta: "Get Individual",
      highlight: true,
      features: [
        { b: "", t: "Everything in Basic" },
        { b: "Full access", t: " to curated UIs from around the web" },
        { b: "Unlimited MCP", t: " for your AI tools (Claude, Cursor and more)", link: "See capabilities" },
        { b: "10 GB", t: " of storage, with more available to buy" },
        { b: "Priority support", t: "" },
        { b: "Early access", t: " to upcoming features" },
      ],
    },
    {
      name: "Team",
      description: "For studios and design teams. Minimum of 2 seats.",
      monthly: "$10",
      yearly: "$8",
      unit: "/seat/mo",
      cta: "Get team membership",
      highlight: false,
      features: [
        { b: "", t: "Everything in Individual, for each editor" },
        { b: "Per-seat", t: " pricing for editors, minimum 2 seats. Viewers are always free" },
        { b: "Shared workspace", t: " with live sync and owner, admin, member and guest roles" },
        { b: "50 GB", t: " of shared storage" },
        { b: "", t: "Buy extra storage for the whole team" },
      ],
    },
  ],
};

export const videos = {
  title: "We fall down design rabbit holes.",
  subtitle: "Digging into the web's most curious corners.",
  channelName: "Moodkeep",
  subscribe: "Subscribe",
  long: [
    { title: "Why so many AI-built websites look alike, and how to fix it", duration: "7:29", image: "/placeholders/art-5.jpg", label: "5 rules" },
    { title: "How websites learned to move, from 2010 to 2026", duration: "8:13", image: "/placeholders/art-2.jpg", label: "Then / Now" },
    { title: "Every web animation trick, explained in ten minutes", duration: "8:25", image: "/placeholders/art-7.jpg", label: "3 tricks" },
  ],
  shortsTitle: "Shorts",
  shorts: [
    { title: "This 3D scroll is 511 still frames", image: "/placeholders/short-1.jpg" },
    { title: "One line of code makes an image chase your cursor", image: "/placeholders/short-2.jpg" },
    { title: "This site has a “made by my 6 y.o.” mode toggle", image: "/placeholders/short-3.jpg" },
    { title: "We reviewed 82 web animations that feel 3D", image: "/placeholders/short-4.jpg" },
    { title: "An AI built the same landing page 25 times", image: "/placeholders/short-5.jpg" },
    { title: "4 ways to show your work on a website", image: "/placeholders/short-6.jpg" },
    { title: "Find a web animation just by describing it", image: "/placeholders/short-7.jpg" },
    { title: "Don't point your AI at an entire website", image: "/placeholders/short-8.jpg" },
  ],
};

export const faq = {
  title: "Answers",
  items: [
    {
      q: "Who is this platform for?",
      a: "Anyone working where code and design overlap: designers who code, developers who care about craft, and studios that keep references, assets and notes for all of their client work.",
    },
    {
      q: `What exactly is ${site.domain}?`,
      a: "A workspace for designers and creative developers. It pairs a curated library of more than a thousand live websites and thousands of UI elements with your own saves, moodboards, written pages and an analyzer that explains how sites are built. Everything you keep is searchable by meaning, not just by name.",
    },
    {
      q: "What can I save here?",
      a: "Whole websites, with their tech stack and fonts detected automatically. Single sections and screen recordings of up to a minute. Images, video, audio, fonts, PDFs and other files up to 200 MB. Links and notes too. Every save gets a title, a description, tags and a short category written for it by our AI model.",
    },
    {
      q: "What's the curated library?",
      a: "A hand-picked gallery of more than a thousand live websites with their fonts and stack listed, plus Elements: thousands of UI sections, interactions and motion pieces from real sites, sorted by pattern, named by technique and credited to the people who actually made them.",
    },
    {
      q: 'What does "analyzing a website" mean?',
      a: "Sign in, paste a URL, and we pull out the recipe: framework (Next.js, Astro, plain HTML), animation libraries, 3D tools, smooth-scroll setup and fonts. Save the result to a folder and revisit it whenever you want.",
    },
    {
      q: "Can I share my work publicly?",
      a: "Yes. Switch on a public profile at moodkeep.app/creator/you, with your avatar, tagline, links and any folders you choose to publish. Use it as a portfolio, a reading list or a shared collection of references for your team or students. Everything else stays private until you decide otherwise, and you can unpublish a folder at any time with a single switch from its settings panel, and links to it will stop working right away.",
    },
    {
      q: "How does MCP work here?",
      a: "Connect Claude, Cursor or another MCP client once, over OAuth. Your AI tool can then search your saves, pull references, read your pages and notes and open the analysis of any site while it works, so the context you collected follows you into every build. Usage counts toward the monthly call limit included in your plan.",
    },
    {
      q: "What's the text editor (Pages)?",
      a: "A block-based Markdown editor with drag-and-drop blocks, code blocks, embeds, headings, lists, quotes and to-dos. Pages live right next to the assets they describe, so briefs, notes and case studies always stay with the work.",
    },
  ],
};

export const cta = {
  titleA: "Your ",
  titlePixelA: "creative",
  titleB: " work",
  titleC: "has a ",
  titlePixelB: "home",
  titleD: " now.",
  body: "Go deeper into design with us.",
  button: "Start Here",
};

export const footer = {
  start: "Start here",
  extension: "Get Extension",
  questions: "Questions?",
  columns: [
    { title: "Product", links: ["Canvas", "MCP", "Analyze", "Extension"] },
    { title: "Resources", links: ["Membership", "Changelog", "Affiliate program", "Guides"] },
    { title: "Compare", links: ["vs Pins", "vs Folders", "vs Notes", "vs Drives", "Alternatives"] },
    { title: "Follow", links: ["LinkedIn", "X", "YouTube", "Threads", "TikTok"] },
  ],
  badges: 4,
};

/** Generated placeholder artwork (abstract gradients, no third-party assets). */
export const art = Array.from({ length: 12 }, (_, i) => `/placeholders/art-${i + 1}.jpg`);
