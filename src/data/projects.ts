export type VisualName = "kome" | "scoutup" | "flood" | "inactivity" | "backtest" | "sustainability"

export type Project = {
  slug: string
  name: string
  year: string
  summary: string
  role: string
  stack: string[]
  links: { label: string; href: string }[]
  visual: VisualName
  /** The number written in rice at the top of the project's page, and what it means */
  rice?: { text: string; meaning: string }
  /** Projects written up elsewhere on the site link there instead of to their own page */
  href?: string
  sections: { title: string; paragraphs: string[] }[]
  images?: { src: string; width: number; height: number; alt: string; caption: string; narrow?: boolean }[]
}

export const projects: Project[] = [
  {
    slug: "kome",
    name: "Kome",
    year: "2026",
    summary:
      "Drop in one image, and Windows reshapes around it—wallpaper, palette, fonts, bars, and widgets. Every look runs as a 15-second trial and reverts unless you keep it.",
    role: "Founder and lead developer since October 2026, building with a small team.",
    stack: ["C#", "Electron", "Rust", "ASP.NET Core", "PostgreSQL", "React", "TanStack Start"],
    links: [{ label: "Download Kome", href: "https://github.com/celi-07/kome-releases/releases/latest" }],
    visual: "kome",
    sections: [
      {
        title: "Try first, commit second",
        paragraphs: [
          "System tweaks are easy to break, so Kome snapshots everything before touching a setting. Every look runs on a 15-second timer and rolls back unless you click Keep. One panic shortcut restores stock Windows on the spot.",
          "AI tools play by the same rule. Kome runs an MCP server so Claude or Cursor can propose a look, bar, or widget—always arriving as a trial you approve or let expire.",
        ],
      },
      {
        title: "A full desktop layer",
        paragraphs: [
          "Kome goes well past theming. It ships its own top bars, dock, Alt + Tab switcher, window tiling, clipboard history, file search, and a visual studio for designing widgets. A native C# host draws the shell while Electron runs settings.",
        ],
      },
      {
        title: "Backend and self-updates",
        paragraphs: [
          "I built the ASP.NET Core and PostgreSQL backend for accounts, shared looks, custom fonts, and releases—alongside the website, analytics dashboard, and bug board.",
          "Kome updates itself in the background and swaps binaries while your PC is locked or idle. If a new build fails to start, it rolls straight back to the installed version.",
        ],
      },
      {
        title: "Rewriting the core in Rust",
        paragraphs: [
          "The next generation replaces both the C# host and Electron with Rust, verified pixel for pixel against the current renderer. In an early clock-only benchmark, memory fell from 36 MB to 5 MB and startup dropped from 487 ms to 166 ms. It is still in testing; the public release runs on C# and Electron.",
        ],
      },
    ],
    images: [
      { src: "/projects/kome-looks.webp", width: 1600, height: 899, alt: "Kome's look picker beside a preview of a desktop with a purple and orange landscape", caption: "Choosing a look and dialing in which layers to apply." },
      { src: "/projects/kome-widget-studio.webp", width: 1600, height: 1000, alt: "Kome's Widget Studio with a clock widget on the canvas and its colors in a side panel", caption: "Editing a clock inside Widget Studio." },
      { src: "/projects/kome-tiling.webp", width: 1600, height: 899, alt: "Kome's tiling settings with a spiral layout previewed over the wallpaper", caption: "Spiral window tiling previewed live over the wallpaper." },
      { src: "/projects/kome-keep.webp", width: 690, height: 456, alt: "Dialog reading Keep this look? with 12 seconds left and buttons Revert now and Keep it", caption: "Ignore the prompt and your old desktop returns.", narrow: true },
    ],
  },
  {
    slug: "scoutup",
    name: "ScoutUp AI",
    year: "2026",
    summary:
      "Records three football drills on one phone, measures every touch and split, and compiles a scouting report for coaches.",
    role: "Built the analysis service: video pipeline, scoring engine, and REST API. Teammates built the web app.",
    stack: ["Python", "YOLO", "Pose estimation", "ST-GCN", "REST API"],
    // The team repository is private, so there is nothing to link to yet
    links: [],
    visual: "scoutup",
    rice: { text: "4", meaning: "taps mark the goal corners—after automatic detection mistook a floor mat for a goal." },
    sections: [
      {
        title: "Speed and form, scored apart",
        paragraphs: [
          "One score is pure geometry: touches, split times, and where a penalty crosses the goal line. The second comes from a pose model grading technique. Both stay separate—fast and sloppy is not the same player as slow and clean.",
        ],
      },
      {
        title: "Why a person taps the goal",
        paragraphs: [
          "Measuring in meters means knowing exactly where the goal sits. Automatic detection failed on real footage—once locking onto a floor mat—and a wrong box looks identical to a right one. Four manual taps on the goal corners solved it.",
          "The app checks the geometry while the operator is still behind the camera, then saves the position as a preset.",
        ],
      },
      {
        title: "Honest gaps over guesses",
        paragraphs: [
          "Each drill runs in isolation so one bad clip never sinks the whole report. Whenever a measurement cannot be trusted, the API omits the number and states why. On a GPU, a two-minute clip processes in about a minute.",
        ],
      },
      {
        title: "What still needs proof",
        paragraphs: [
          "The pose model trained on 2,624 activity clips, only 25 of them football drills. On football footage it trails a simple baseline, so its form score should not be used to evaluate players yet. Penalty tracking also needs a stronger ball detector.",
        ],
      },
    ],
  },
  {
    slug: "km-flood-priority",
    name: "KM Flood Priority",
    year: "2026",
    summary:
      "A QGIS plugin that turns Jakarta flood records and elevation data into a field-check priority list along the Ciliwung river.",
    role: "Team of three. Scaled the study from one urban village to ten, added the terrain score, and shipped v1.2.0.",
    stack: ["Python", "QGIS", "OpenStreetMap", "FABDEM"],
    links: [
      { label: "Code & report", href: "https://github.com/DlegendZ/MelayuSiaga-GIS" },
      { label: "Install v1.2.0", href: "https://github.com/DlegendZ/MelayuSiaga-GIS/releases/tag/v1.2.0" },
    ],
    visual: "flood",
    rice: { text: "105", meaning: "neighborhood units ranked across 10 East Jakarta urban villages." },
    sections: [
      {
        title: "From raw records to priority tiers",
        paragraphs: [
          "The plugin audits each flood record, merges nearby dates into single episodes, and assigns every neighborhood unit (RW) a tier with a written reason. Across 105 RWs in 10 East Jakarta villages, 2025 logs put 10 in high priority and 8 in medium.",
        ],
      },
      {
        title: "Breaking ties with terrain",
        paragraphs: [
          "Tiers alone do not tell a team which RW to inspect first inside the same bracket. I added a composite score factoring in how much of each RW sits in mapped flood zones and how much lies within three meters of river level.",
        ],
      },
      {
        title: "Unrecorded does not mean safe",
        paragraphs: [
          "The other 87 RWs have no logged flood events, and the map states that plainly instead of calling them safe. The score orders field checks—it does not forecast floods.",
        ],
      },
    ],
    images: [
      { src: "/projects/flood-corridor.webp", width: 851, height: 1850, alt: "Map of the Ciliwung corridor with neighborhood units shaded from pale yellow to dark red by final score", caption: "All 105 RWs by final score—darker means check first. Map data: DKI Jakarta, OpenStreetMap contributors, FABDEM.", narrow: true },
    ],
  },
  {
    slug: "price-action-engine",
    name: "Price Action Engine",
    year: "2026",
    summary:
      "Scores ~1,800 US and Indonesian stocks daily—and tests whether the score actually means anything. Mostly it does not, and the app says so.",
    role: "Solo project, built for my own portfolio.",
    stack: ["Python", "SQLite", "React", "TypeScript", "Supabase"],
    links: [],
    visual: "backtest",
    rice: { text: "17.7%", meaning: "of the first backtest’s buys were impossible to fill." },
    sections: [
      {
        title: "From holdings tracker to signal engine",
        paragraphs: [
          "It began as a dashboard for my own holdings with slider-driven projections. I then wired in a 0–100 scoring engine combining seven signals, including momentum, trend, and drawdown.",
        ],
      },
      {
        title: "Auditing a result too good to be true",
        paragraphs: [
          "The first Indonesian backtest showed 87.4% annual growth while the index dropped. Checking the trade log caught the flaw: 17.7% of buys fell on days a stock was locked at its price limit—orders nobody could have filled.",
          "Blocking unfillable trades cut the figure to 48.5%. I still do not trust it: the top 5% of positions generated more than all of the profit.",
        ],
      },
      {
        title: "No moving the goalposts",
        paragraphs: [
          "I logged my hypotheses before running the tests and froze the weights afterward. In the US backtest, the strategy returned 26.0% a year versus 32.0% for QQQ. The dashboard displays recent signal accuracy right next to each day's scores.",
        ],
      },
    ],
  },
  {
    slug: "player-inactivity",
    name: "Will they play again?",
    year: "2026",
    summary:
      "Reads a mobile game player's first five days of activity to flag who is likely to stop playing over the next ten.",
    role: "Data mining project, team of six. Built and deployed the Streamlit app and packaged the study.",
    stack: ["Python", "scikit-learn", "Streamlit"],
    links: [{ label: "Code & study", href: "https://github.com/Natur7a/group1-player-inactivity" }],
    visual: "inactivity",
    rice: { text: "5", meaning: "days of early play are enough to flag likely churn over the next ten." },
    sections: [
      {
        title: "Recency beats volume",
        paragraphs: [
          "Both players in the chart played nine rounds with identical scores. Moving just the final round from hour 8 to hour 115 is enough to clear the churn alert.",
        ],
      },
      {
        title: "Out-of-time validation",
        paragraphs: [
          "Tested on 5,131 devices from a later window than training, the random forest scored 0.658 macro F1—beating a simple play-count baseline at 0.610.",
        ],
      },
      {
        title: "Where the model misses",
        paragraphs: [
          "It misses 15.1% of busy starters who later quit, versus just 0.3% of everyone else. When a high-activity starter clears the alert, the app shows an explicit caution.",
        ],
      },
    ],
  },
  {
    slug: "code-sustainability",
    name: "AI-Driven Code Sustainability",
    year: "2026",
    summary:
      "Research paper on teaching small LLMs to spot energy-wasting TypeScript—and why the exact same training helped one model and broke the other.",
    role: "Five authors. Built and labeled the dataset; drafted the method, results, and conclusion.",
    stack: ["TypeScript", "Python", "QLoRA"],
    links: [],
    visual: "sustainability",
    href: "/Research/ai-driven-code-sustainability",
    sections: [],
  },
]

/** Projects that have their own page under /Projects */
export const projectPages = projects.filter((project) => !project.href)

export const projectHref = (project: Project) => project.href ?? `/Projects/${project.slug}`

export type SmallProject = {
  id: string
  name: string
  year: string
  summary: string
  role: string
  stack: string
  link?: { label: string; href: string }
}

export const smallProjects: SmallProject[] = [
  {
    id: "trackora",
    name: "Trackora",
    year: "2026",
    summary: "Personal finance tracker with monthly analytics, next-month spend forecasts, and savings goals.",
    role: "Team project. Built the analytics view, spend forecast, and Excel import/export.",
    stack: "React, TypeScript, Supabase",
    link: { label: "View code", href: "https://github.com/Natur7a/Trackora" },
  },
  {
    id: "jogmap",
    name: "JogMap",
    year: "2026",
    summary: "Matches runners and local jogging events on a 3D map of Alam Sutera.",
    role: "Team project. Owned production deployment.",
    stack: "Laravel, Vue, MapLibre, Fly.io",
    link: { label: "View code", href: "https://github.com/ItsmeHaans/Jogmap" },
  },
  {
    id: "overlay-task",
    name: "Overlay Task",
    year: "2026",
    summary: "Pins today's markdown checklist over your desktop. The prototype that sparked Kome.",
    role: "Solo build.",
    stack: "Electron, JavaScript",
  },
  {
    id: "t3-code",
    name: "T3 Code fix",
    year: "2026",
    summary: "Patched missing Japanese text rendering in the file viewer of this open-source coding app.",
    role: "Open-source patch.",
    stack: "TypeScript, React",
    link: { label: "View fork", href: "https://github.com/Natur7a/t3code" },
  },
  {
    id: "scrollguard",
    name: "ScrollGuard",
    year: "2026",
    summary: "Early Android build that intercepts and closes Instagram Reels and YouTube Shorts on sight.",
    role: "Solo build.",
    stack: "Java, Android",
  },
  {
    id: "enhanceme",
    name: "EnhanceMe",
    year: "2026",
    summary: "Chrome extension that flags missing context in a prompt before you send it to an AI chat.",
    role: "Solo prototype.",
    stack: "React, TypeScript, Chrome MV3",
  },
  {
    id: "portfolio",
    name: "This site",
    year: "2025, 2026",
    summary: "First shipped in July 2025 and rebuilt from scratch in December 2026.",
    role: "Solo build.",
    stack: "Next.js, Tailwind CSS",
    link: { label: "View code", href: "https://github.com/Natur7a/Portfolio" },
  },
  {
    id: "snippeteer",
    name: "Snippeteer",
    year: "2025",
    summary: "Paste rough code into a Monaco editor and let Gemini clean it up.",
    role: "Solo prototype.",
    stack: "Next.js, Monaco, Gemini API",
  },
  {
    id: "spring-catalog",
    name: "Spring Catalog",
    year: "2025",
    summary: "Product catalog site built for a human-computer interaction course.",
    role: "Coursework.",
    stack: "HTML, CSS, JavaScript",
  },
]

/** 2026, taken from first and last commits (the paper uses its draft dates). Dates are MM-DD. */
export type YearEntry = { name: string; href: string; from: string; to: string }

export const yearEntries: YearEntry[] = [
  { name: "BINUS School systems", href: "/#roles", from: "01-01", to: "12-22" },
  { name: "Trackora", href: "/#trackora", from: "04-13", to: "06-05" },
  { name: "Code sustainability paper", href: "/Research/ai-driven-code-sustainability", from: "07-25", to: "09-24" },
  { name: "Price Action Engine", href: "/Projects/price-action-engine", from: "09-03", to: "09-14" },
  { name: "ScoutUp AI", href: "/Projects/scoutup", from: "09-15", to: "09-17" },
  { name: "Kome", href: "/Projects/kome", from: "10-07", to: "12-22" },
  { name: "KM Flood Priority", href: "/Projects/km-flood-priority", from: "12-07", to: "12-22" },
  { name: "Will they play again?", href: "/Projects/player-inactivity", from: "12-14", to: "12-20" },
]
