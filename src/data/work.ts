export type Role = {
  title: string
  duration: string
  intro: string
  work: { lead: string; text: string }[]
  stack: string
}

export const roles: Role[] = [
  {
    title: "Junior Software Engineer",
    duration: "2026",
    intro:
      "I built and maintained the finance and operations systems that BINUS School staff use every day. In 2026 I committed to 13 of the platform's repositories.",
    work: [
      {
        lead: "Event registration and payments",
        text: "People from outside the school can register and pay for events. I built the approval steps, the Excel payment import with a preview before saving, and the participant reports.",
      },
      {
        lead: "Queueing for student services",
        text: "Staff call, recall and move students between counters, with live updates through SignalR.",
      },
      { lead: "Case reporting", text: "Cases carry a category, risk level and status, and changes are kept in a history." },
      {
        lead: "Student health records, staff profiles and venue booking",
        text: "I worked on features for each of these in the second half of the year.",
      },
      {
        lead: "Platform upkeep",
        text: "I moved services to .NET 8, fixed security scan findings, and handled production issues.",
      },
    ],
    stack: "C#, ASP.NET Core, LINQ, SignalR, SQL, Azure Functions, Azure DevOps",
  },
  {
    title: "Full-Stack Developer Intern",
    duration: "March 2025 to February 2026",
    intro: "I joined through the Associate Member Program and worked mainly on academic scoring.",
    work: [
      {
        lead: "Copy Score, from over 30 minutes to under 10 seconds",
        text: "I batched the large queries and replaced repeated searches with dictionary lookups.",
      },
      {
        lead: "Score entry with status tracking",
        text: "Teachers can see what is submitted, pending or upcoming. It improved their productivity by about 40%.",
      },
      {
        lead: "Absence notifications",
        text: "I built and deployed the cloud service that sends emails about student absences. It is used in production.",
      },
      {
        lead: "Data fixes",
        text: "I tracked down inconsistent records in tables with many-to-many links, working with senior engineers.",
      },
    ],
    stack: "C#, ASP.NET Core Razor Pages, LINQ, JavaScript, SQL, Bootstrap, Azure DevOps",
  },
]

/** The four pieces of work told in full on the home page */
export const highlights = [
  {
    tab: "Copy Score",
    statement: "Copying student scores took over 30 minutes. I got it under 10 seconds.",
    text: ["I batched the large queries and replaced repeated searches with dictionary lookups."],
    role: roles[1],
  },
  {
    tab: "Score entry",
    statement: "Teachers can see what is submitted, pending or upcoming.",
    text: ["Score entry with status tracking. It improved their productivity by about 40%."],
    role: roles[1],
  },
  {
    tab: "Event payments",
    statement: "People from outside the school can register and pay for events.",
    text: ["I built the approval steps, the Excel payment import with a preview before saving, and the participant reports."],
    role: roles[0],
  },
  {
    tab: "Live queues",
    statement: "Staff call, recall and move students between counters, live.",
    text: ["Queueing for student services, with updates sent through SignalR."],
    role: roles[0],
  },
]

export const skills = [
  { name: "At BINUS", list: "C#, .NET, ASP.NET Core, LINQ, SQL, JavaScript, Git, Azure DevOps" },
  { name: "In my projects", list: "TypeScript, React, Next.js, Python, PostgreSQL, Supabase, Electron, Tailwind CSS" },
  { name: "New to me in 2026", list: "Rust, SignalR, MCP servers, computer vision, model fine-tuning, QGIS, Laravel" },
]

export const education = {
  degree: "Bachelor of Engineering in Computer Science, Global Class, at Bina Nusantara University.",
  years: "2024 to 2028 (expected)",
  gpa: "3.75 / 4.00",
  coursework: [
    { href: "/Projects/km-flood-priority", name: "KM Flood Priority", course: "Geographic information systems" },
    { href: "/Projects/player-inactivity", name: "Will they play again?", course: "Data mining" },
    { href: "#spring-catalog", name: "Spring Catalog", course: "Human-computer interaction" },
  ],
}
