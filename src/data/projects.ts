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
      "A Windows app that turns one picture into a matching desktop: wallpaper, colors, fonts, widgets and bars. You try a look for 15 seconds, and it reverts unless you keep it.",
    role: "I started Kome in October 2026. I lead it and do most of the development, with a small team.",
    stack: ["C#", "Electron", "Rust", "ASP.NET Core", "PostgreSQL", "React", "TanStack Start"],
    links: [{ label: "Download Kome", href: "https://github.com/celi-07/kome-releases/releases/latest" }],
    visual: "kome",
    sections: [
      {
        title: "Every change is a trial",
        paragraphs: [
          "Changing system settings is easy to get wrong, so Kome saves what it is about to change first. A look goes on for 15 seconds, then everything goes back unless you press Keep. A panic key returns the PC to stock Windows.",
          "The same rule covers AI apps. Kome runs an MCP server, so Claude or Cursor can suggest a look, a widget or a bar, and it still arrives as a trial you accept or let expire.",
        ],
      },
      {
        title: "What it replaces",
        paragraphs: [
          "Beyond looks, Kome has its own nav bars, dock, Alt + Tab switcher, window tiling, clipboard history, file search and a studio for designing widgets. A native C# host draws them, and the settings app is Electron.",
        ],
      },
      {
        title: "Around the app",
        paragraphs: [
          "I also built the ASP.NET Core and PostgreSQL backend for accounts, shared looks, custom fonts and releases, the website with its analytics page, and a ticket board for bug reports.",
          "Kome updates itself while it runs. It downloads a new version in the background and swaps it in when the PC is locked or idle. If the new version fails to start, Kome goes back to the installed one.",
        ],
      },
      {
        title: "Moving to Rust",
        paragraphs: [
          "The next version replaces the C# host and Electron with Rust, checked against the old code pixel by pixel. In an early benchmark that drew only the clock, the Rust host used 5 MB of memory against 36 MB, and started in 166 ms against 487 ms. That work is still in testing, and the released app is the C# and Electron one.",
        ],
      },
    ],
    images: [
      { src: "/projects/kome-looks.webp", width: 1600, height: 899, alt: "Kome's look picker beside a preview of a desktop with a purple and orange landscape", caption: "Picking a look, and how much of it to apply." },
      { src: "/projects/kome-widget-studio.webp", width: 1600, height: 1000, alt: "Kome's Widget Studio with a clock widget on the canvas and its colors in a side panel", caption: "Widget Studio, editing a clock." },
      { src: "/projects/kome-tiling.webp", width: 1600, height: 899, alt: "Kome's tiling settings with a spiral layout previewed over the wallpaper", caption: "Tiling, with the spiral layout selected." },
      { src: "/projects/kome-keep.webp", width: 690, height: 456, alt: "Dialog reading Keep this look? with 12 seconds left and buttons Revert now and Keep it", caption: "Do nothing and the old desktop comes back.", narrow: true },
    ],
  },
  {
    slug: "scoutup",
    name: "ScoutUp AI",
    year: "2026",
    summary:
      "Films a player doing three football drills on one phone, measures what happened, and writes a report for coaches and scouts.",
    role: "I built the analysis service: video processing, scoring and the API. Teammates built the web app.",
    stack: ["Python", "YOLO", "Pose estimation", "ST-GCN", "REST API"],
    // The team repository is private, so there is nothing to link to yet
    links: [],
    visual: "scoutup",
    rice: { text: "4", meaning: "taps mark the goal corners, because the automatic detector once returned a floor mat." },
    sections: [
      {
        title: "Two questions, scored apart",
        paragraphs: [
          "The first score is arithmetic on positions: touches, split times, where a penalty crossed the goal line. The second comes from a small pose model and asks how well the drill was done. Both are always shown, because fast but sloppy is a different player from slow but clean.",
        ],
      },
      {
        title: "Why a person taps the goal",
        paragraphs: [
          "Measuring in meters means knowing where the goal is. I tried detecting it automatically, and on real footage the detector returned a floor mat. A wrong detection looks the same as a right one, so I replaced it with four taps on the goal corners.",
          "The taps are checked while the operator is still at the camera, then saved as a preset for that position.",
        ],
      },
      {
        title: "Refusing to guess",
        paragraphs: [
          "Each drill is processed on its own, so one bad clip does not sink the report. If a measurement cannot be trusted, the service gives a reason and leaves the number out. On a GPU, a two-minute clip takes about a minute.",
        ],
      },
      {
        title: "What is not proven yet",
        paragraphs: [
          "The pose model learned from 2,624 samples of people doing all kinds of activities, and only 25 were football drills. On football clips it scored below a simple baseline, so its rating should not be used to judge players yet. Penalty tracking also needs a better ball detector.",
        ],
      },
    ],
  },
  {
    slug: "km-flood-priority",
    name: "KM Flood Priority",
    year: "2026",
    summary:
      "A QGIS plugin that reads Jakarta's flood records and ranks which neighborhoods along the Ciliwung river to check first.",
    role: "Team of three. I extended the study from one urban village to ten, and added the terrain score and the 1.2.0 release.",
    stack: ["Python", "QGIS", "OpenStreetMap", "FABDEM"],
    links: [
      { label: "Code and report", href: "https://github.com/DlegendZ/MelayuSiaga-GIS" },
      { label: "Install version 1.2.0", href: "https://github.com/DlegendZ/MelayuSiaga-GIS/releases/tag/v1.2.0" },
    ],
    visual: "flood",
    rice: { text: "105", meaning: "neighborhood units ranked, across 10 urban villages." },
    sections: [
      {
        title: "From records to a ranking",
        paragraphs: [
          "The plugin checks each flood record, joins dates close together into one episode, and gives every neighborhood unit (RW) a class with a written reason. The study covers 105 RW in 10 urban villages of East Jakarta. The 2025 records put 10 in the high class and 8 in medium.",
        ],
      },
      {
        title: "Adding the ground itself",
        paragraphs: [
          "The classes do not say which RW to visit first within a class. I added a final score that also counts how much of each RW is mapped as flood-prone, and how much sits within three meters of the river's level.",
        ],
      },
      {
        title: "No record does not mean safe",
        paragraphs: [
          "The other 87 RW have no recorded flood, and the map says that instead of calling them safe. The score is an order for field checks. It does not predict floods.",
        ],
      },
    ],
    images: [
      { src: "/projects/flood-corridor.webp", width: 851, height: 1850, alt: "Map of the Ciliwung corridor with neighborhood units shaded from pale yellow to dark red by final score", caption: "All 105 RW by final score. Darker ones come first. Map data: DKI Jakarta, OpenStreetMap contributors, FABDEM.", narrow: true },
    ],
  },
  {
    slug: "price-action-engine",
    name: "Price Action Engine",
    year: "2026",
    summary:
      "Scores about 1,800 US and Indonesian stocks every day, and tests whether the score means anything. Mostly it does not, and the app says so.",
    role: "Solo project, for my own portfolio.",
    stack: ["Python", "SQLite", "React", "TypeScript", "Supabase"],
    links: [],
    visual: "backtest",
    rice: { text: "17.7%", meaning: "of the first backtest’s buys could not have happened." },
    sections: [
      {
        title: "What it does",
        paragraphs: [
          "It started as a dashboard for my own holdings, with a slider-driven projection of where they could be in later years. Then I added an engine that scores stocks from 0 to 100 on seven signals, including momentum, trend and drawdown.",
        ],
      },
      {
        title: "The result that was too good",
        paragraphs: [
          "My Indonesian backtest first showed 87.4% growth a year while the index fell. The trade log explained part of it: 17.7% of the buys were on days when a stock was locked at its price limit, so nobody could have bought it.",
          "Blocking those trades cut the figure to 48.5%. I do not trust that one either, because the top 5% of positions made more than all of the profit.",
        ],
      },
      {
        title: "Keeping myself honest",
        paragraphs: [
          "I wrote down my predictions before running the tests and kept the score's weights fixed afterwards. In the US test the strategy returned 26.0% a year against 32.0% for QQQ. The app shows how well the score has been working lately, next to the scores themselves.",
        ],
      },
    ],
  },
  {
    slug: "player-inactivity",
    name: "Will they play again?",
    year: "2026",
    summary:
      "Watches a mobile game player's first five days and flags who is likely to stop playing over the next ten.",
    role: "Data mining project, team of six. I built and published the web app and packaged the study.",
    stack: ["Python", "scikit-learn", "Streamlit"],
    links: [{ label: "Code and study", href: "https://github.com/Natur7a/group1-player-inactivity" }],
    visual: "inactivity",
    rice: { text: "5", meaning: "days of play are enough to flag who may stop over the next ten." },
    sections: [
      {
        title: "Timing beats volume",
        paragraphs: [
          "The two players in the chart each played nine rounds with the same scores. Only the last round moves, from hour 8 to hour 115, and that is enough to clear the alert.",
        ],
      },
      {
        title: "How it did",
        paragraphs: [
          "The random forest was tested on 5,131 devices from a later period than it learned from. It scored 0.658 macro F1, against 0.610 for simply counting plays.",
        ],
      },
      {
        title: "Who it misses",
        paragraphs: [
          "The model misses 15.1% of busy starters who quit, and only 0.3% of everyone else. So the app shows a caution when a busy starter gets no alert.",
        ],
      },
    ],
  },
  {
    slug: "code-sustainability",
    name: "AI-Driven Code Sustainability",
    year: "2026",
    summary:
      "A research paper on teaching small language models to spot energy-wasting TypeScript. The same training helped one model and broke the other.",
    role: "Five authors. I built and labeled the dataset, and drafted the method, results and conclusion.",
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
    summary: "Personal finance tracker with monthly analytics, a spending forecast and savings goals.",
    role: "Team project. I built the analytics page, the next-month forecast, and Excel import and export.",
    stack: "React, TypeScript, Supabase",
    link: { label: "Trackora code", href: "https://github.com/Natur7a/Trackora" },
  },
  {
    id: "jogmap",
    name: "JogMap",
    year: "2026",
    summary: "Find running partners and join jogging events on a 3D map of Alam Sutera.",
    role: "Team project. I handled the deployment.",
    stack: "Laravel, Vue, MapLibre, Fly.io",
    link: { label: "JogMap code", href: "https://github.com/ItsmeHaans/Jogmap" },
  },
  {
    id: "overlay-task",
    name: "Overlay Task",
    year: "2026",
    summary: "Keeps today's checklist from a markdown note on top of the desktop. Kome grew out of it.",
    role: "Solo project.",
    stack: "Electron, JavaScript",
  },
  {
    id: "t3-code",
    name: "T3 Code fix",
    year: "2026",
    summary: "Japanese text did not show up in the file viewer of this open-source coding app. I fixed it on my fork.",
    role: "Open-source patch.",
    stack: "TypeScript, React",
    link: { label: "T3 Code fork", href: "https://github.com/Natur7a/t3code" },
  },
  {
    id: "scrollguard",
    name: "ScrollGuard",
    year: "2026",
    summary: "Android app that closes Instagram Reels and YouTube Shorts as soon as they open. An early build.",
    role: "Solo project.",
    stack: "Java, Android",
  },
  {
    id: "enhanceme",
    name: "EnhanceMe",
    year: "2026",
    summary: "Chrome extension that spots missing requirements in a prompt before you send it to an AI chat.",
    role: "Solo prototype.",
    stack: "React, TypeScript, Chrome MV3",
  },
  {
    id: "portfolio",
    name: "This site",
    year: "2025, 2026",
    summary: "First built in July 2025 and redesigned in December 2026.",
    role: "Solo project.",
    stack: "Next.js, Tailwind CSS",
    link: { label: "Site code", href: "https://github.com/Natur7a/Portfolio" },
  },
  {
    id: "snippeteer",
    name: "Snippeteer",
    year: "2025",
    summary: "Paste messy code into an editor and Gemini cleans it up.",
    role: "Solo prototype.",
    stack: "Next.js, Monaco, Gemini API",
  },
  {
    id: "spring-catalog",
    name: "Spring Catalog",
    year: "2025",
    summary: "Product catalog site for a human-computer interaction course.",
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
