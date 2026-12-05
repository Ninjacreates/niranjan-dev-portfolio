/**
 * ─────────────────────────────────────────────────────────────────────────────
 *  EDIT EVERYTHING HERE.
 *  This is the only file you need to touch to make the portfolio yours.
 *  Anything marked  // ← PLACEHOLDER  is sample text — swap it for the real thing.
 * ─────────────────────────────────────────────────────────────────────────────
 */

export const profile = {
  name: "Niranjan",
  wordmark: "NIRANJAN",
  descriptor: "CREATIVE DEVELOPER",
  gradeMark: "09",
  role: "Student Developer",
  grade: "9th Grade",
  // ← PLACEHOLDER: school name — replace with the real one, or delete the line.
  school: "Chinmaya Vidyalaya, Kunnumpuram",
  // ← PLACEHOLDER: location
  location: "Kerala, India",
  // Add a public contact email here when you are ready to share one.
  email: "",
  links: [
    { label: "GitHub", href: "https://github.com/Ninjacreates" },
    { label: "Gmail", href: "https://mail.google.com/mail/?view=cm&fs=1" },
  ],
  portrait: "/img/niranjan-portrait.jpg",
  avatar: "/img/niranjan-avatar.jpg",
  portraitAlt:
    "Niranjan, a 9th-grade student developer, photographed in a light shirt against a plain background.",
  tagline:
    "I read, explore, experiment, and build. I do not have one lane — I like discovering what happens when I try something new.",
};

/** The two hero lines. Line 1 renders filled, line 2 outlined. */
export const hero = {
  line1: "CURIOUS BY NATURE.",
  line2: "BUILDER BY CHOICE.",
  kicker: "9TH GRADE · STUDENT DEVELOPER · KERALA, INDIA",
  ctas: [
    { label: "Explore my work", href: "#work" },
    { label: "About me", href: "#about" },
  ],
};

/** The marquee band that scrolls across the page. */
export const marquee = [
  "REACT.JS",
  "THREE.JS",
  "PYTHON",
  "ESP8266",
  "ARDUINO",
  "AI",
  "ORBITAL MECHANICS",
  "MUN",
  "PUBLIC SPEAKING",
  "GIT",
];

export type Project = {
  index: string;
  slug: string;
  title: string;
  subtitle: string;
  year: string;
  blurb: string;
  /** Longer case-study copy. Honest, no invented metrics. */
  detail: string[];
  stack: string[];
  /** What actually works vs. what is still experimental. */
  status: { label: string; state: "working" | "experimental" }[];
  accent: string;
  accentSoft: string;
  /** Which illustration to render. */
  art: "clara" | "chin" | "morni" | "morningkit";
  featured?: boolean;
};

export const projects: Project[] = [
  {
    index: "01",
    slug: "clara",
    title: "CLARA",
    subtitle: "Cleaning Kit Website",
    year: "2025",
    blurb:
      "A product-focused website for a cleaning kit — built around a clean, fresh visual identity and a calm, easy-to-read product story.",
    detail: [
      "CLARA is a website project I built for a cleaning kit. The goal was simple: make a product page that feels fresh and trustworthy rather than loud.",
      "I designed the layout, the type scale and the product presentation myself, and drew the kit illustrations as inline SVG so they stay crisp at any size and cost nothing to load.",
      "It is the project I am proudest of visually — it taught me that restraint and spacing do more work than decoration.",
    ],
    stack: ["HTML", "CSS", "JavaScript", "SVG"],
    status: [
      { label: "Product page & layout", state: "working" },
      { label: "Custom SVG illustrations", state: "working" },
      { label: "Responsive layout", state: "working" },
    ],
    accent: "#79D8E8",
    accentSoft: "rgba(121, 216, 232, 0.14)",
    art: "clara",
    featured: true,
  },
  {
    index: "02",
    slug: "chin-ai",
    title: "CHIN AI",
    subtitle: "School AI Assistant · also known as Chin Yantra",
    year: "OCT 2026",
    blurb:
      "An AI learning companion built for my school — conversational help across subjects, with a friendly robot identity instead of a blank chat box.",
    detail: [
      "Chin AI (also called Chin Yantra) is an AI assistant I developed for my school. The idea was an interactive learning companion for students, not another generic chatbot.",
      "It covers AI-powered conversational assistance, support across school subjects, and a spirituality / Bhagavad Gita learning track. It also explores camera-based question assistance — pointing a camera at a question — and voice interaction.",
      "The part I care about most is the identity: a friendly robot character and a warm interface, so students feel like they are talking to something that belongs to their school.",
    ],
    stack: ["Python", "AI / LLM APIs", "JavaScript", "Voice"],
    status: [
      { label: "Conversational assistance", state: "working" },
      { label: "Subject support", state: "working" },
      { label: "Bhagavad Gita learning track", state: "working" },
      { label: "Camera-based question help", state: "experimental" },
      { label: "Voice interaction", state: "experimental" },
    ],
    accent: "#527BFF",
    accentSoft: "rgba(82, 123, 255, 0.14)",
    art: "chin",
  },
  {
    index: "03",
    slug: "morni",
    title: "MORNI",
    subtitle: "Morning Routine × Robotics",
    year: "LATE NOV 2026",
    blurb:
      "A morning-routine project that pairs a web dashboard with a physical device — reminders, timers and a small LCD that sits on your desk.",
    detail: [
      "MORNI is my morning routine and robotics project. It combines a website-based dashboard with a physical hardware prototype, so the routine lives both on screen and on the desk.",
      "The hardware side uses an ESP8266 / NodeMCU board driving an LCD display. The web side is a dashboard for managing the routine, setting timers and reminders, and interacting with the device.",
      "This is the project that taught me the most, because half the bugs were not in the code — they were in the wiring, the power and the timing.",
    ],
    stack: ["ESP8266 / NodeMCU", "Arduino C++", "LCD", "Web dashboard"],
    status: [
      { label: "Web dashboard", state: "working" },
      { label: "LCD information display", state: "working" },
      { label: "Timers & reminders", state: "working" },
      { label: "Two-way device interaction", state: "experimental" },
    ],
    accent: "#D97757",
    accentSoft: "rgba(217, 119, 87, 0.14)",
    art: "morni",
  },
  {
    index: "04",
    slug: "morning-kit",
    title: "MORNING KIT",
    subtitle: "Website",
    year: "2025",
    blurb:
      "A separate website project with a warm, morning-inspired identity — a quieter piece of work that let me experiment with colour and pacing.",
    detail: [
      "Morning Kit is another website project I have worked on, kept separate from MORNI. It has a warm, morning-inspired visual identity.",
      "It was a place to experiment with colour, pacing and a softer tone than my other projects — less product, more atmosphere.",
    ],
    stack: ["HTML", "CSS", "JavaScript"],
    status: [{ label: "Website build", state: "working" }],
    accent: "#D7FF2E",
    accentSoft: "rgba(215, 255, 46, 0.12)",
    art: "morningkit",
  },
];

export type Interest = {
  key: string;
  title: string;
  line: string;
  body: string;
  accent: string;
  art: "space" | "coding" | "robotics" | "speaking" | "mun";
};

export const interests: Interest[] = [
  {
    key: "space",
    title: "SPACE",
    line: "Astronomy & futuristic technology",
    body: "Orbits, launch windows, and the engineering that gets something off the ground. I read about it the way other people watch series.",
    accent: "#79D8E8",
    art: "space",
  },
  {
    key: "coding",
    title: "CODING",
    line: "Software & building for the web",
    body: "The fastest way to find out whether an idea is any good is to build a small version of it and watch it break.",
    accent: "#D7FF2E",
    art: "coding",
  },
  {
    key: "robotics",
    title: "ROBOTICS",
    line: "Hardware, sensors & boards",
    body: "ESP8266, sensors, LCDs, jumper wires. Half of it is code, the other half is wondering why the board is not booting.",
    accent: "#D97757",
    art: "robotics",
  },
  {
    key: "speaking",
    title: "PUBLIC SPEAKING",
    line: "Talking to a room",
    body: "Standing up and making an argument land is a skill you can only practise in front of people. I like the pressure.",
    accent: "#527BFF",
    art: "speaking",
  },
  {
    key: "mun",
    title: "MUN",
    line: "Model United Nations",
    body: "Research, negotiation, and holding a position under time pressure. The closest thing to a sport that happens in a suit.",
    accent: "#F4F0E8",
    art: "mun",
  },
];

export const mun = {
  heading: "THE FLOOR IS MINE.",
  intro:
    "Model United Nations is where I learned to research a topic properly, then defend it out loud. Two results so far:",
  achievements: [
    {
      level: "SCHOOL-LEVEL MUN",
      award: "BEST DELEGATE",
      note: "Best Delegate at a school-level Model United Nations conference.",
      accent: "#D7FF2E",
    },
    {
      level: "COLLEGE-LEVEL MUN",
      award: "6TH PLACE",
      note: "6th place / Honourable Mention at a college-level Model United Nations conference.",
      accent: "#D97757",
    },
  ],
  skills: ["RESEARCH", "NEGOTIATION", "DIPLOMACY", "CRITICAL THINKING", "CONFIDENCE"],
  otherHighlights: [
    { label: "NATIONAL LEVEL", title: "Stogofest", note: "Participated at the national-level Stogofest.", accent: "#79D8E8" },
    { label: "DISTRICT LEVEL", title: "Karate — Gold", note: "Won a gold medal at a district-level karate tournament.", accent: "#D7FF2E" },
    { label: "RECOGNITION", title: "CSIR-NIIST", note: "Received appreciation and a bouquet of flowers from Dr. C. Anandharamakrishnan at NIIST.", accent: "#D97757" },
    { label: "SCIENCE EXHIBITION", title: "SNIT · Pathanamthitta", note: "Was part of the science exhibition team presenting MORNI.", accent: "#B98CFF" },
  ],
};

export const wishlist = {
  heading: "THE NEXT UPGRADE",
  label: "CURRENT DREAM SETUP",
  items: ["MacBook", "Claude", "Unlimited ideas"],
  note: "One of these is already working.",
};

export type TimelineItem = { year: string; title: string; detail: string };

export const timeline: TimelineItem[] = [
  {
    year: "2025",
    title: "CLARA",
    detail: "A cleaning-kit website project that gave me room to experiment with product presentation and visual design.",
  },
  {
    year: "OCT 2026",
    title: "CHIN AI",
    detail: "An AI learning companion concept built for my school, also known as Chin Yantra.",
  },
  {
    year: "LATE NOV 2026",
    title: "MORNI",
    detail: "A morning-routine robotics project presented at the Sree Narayana Institute of Technology science exhibition.",
  },
  {
    year: "ONGOING",
    title: "Curiosity, without a fixed lane",
    detail: "Reading, exploring AI and robotics, practising public speaking, and learning by building.",
  },
];

export const about = {
  heading: "A JACK OF MANY TRADES. ALWAYS BUILDING.",
  kicker: "ABOUT",
  paragraphs: [
    "I'm Niranjan — a curious student, reader, and hands-on builder. I like doing a lot of different things, and I usually learn by jumping in, trying something, and figuring it out as I go.",
    "One day that might mean coding an AI idea, another day wiring up a robot, reading about space, preparing for MUN, or exploring something completely different. I do not have my future mapped out yet, and I am okay with that.",
    "You could call me a jack of all trades. I would rather stay curious, keep experimenting, and make things than wait until I have the perfect plan.",
  ],
  labels: [
    "CURIOUS",
    "READER",
    "BUILDER",
    "AI",
    "ROBOTICS",
    "SPACE",
    "MUN",
    "EXPERIMENTS",
  ],
};

export const contact = {
  heading1: "GOT AN IDEA?",
  heading2: "LET'S BUILD IT.",
  note: "The fastest way to reach me is email. I read everything.",
};

export const nav = [
  { label: "Work", href: "#work" },
  { label: "About", href: "#about" },
  { label: "Interests", href: "#interests" },
  { label: "Agent Studio", href: "#agents" },
  { label: "MUN", href: "#mun" },
  { label: "Builder's Log", href: "#builders-log" },
  { label: "Contact", href: "#contact" },
];