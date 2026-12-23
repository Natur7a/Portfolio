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
      "Built and maintained the finance and operations tools BINUS School staff rely on daily—committing to 13 platform repositories in 2026.",
    work: [
      {
        lead: "External event registration & payments",
        text: "Built approval workflows, Excel payment imports with a pre-save preview, and participant reports so outside guests can register and pay end to end.",
      },
      {
        lead: "Real-time student service queues",
        text: "Enabled staff to call, recall, and move students across counters with live SignalR updates.",
      },
      { lead: "Case tracking", text: "Built categorized case reporting with risk levels, statuses, and full change history." },
      {
        lead: "Health records, staff profiles & venues",
        text: "Shipped features across all three modules during the second half of the year.",
      },
      {
        lead: "Platform upgrades & security",
        text: "Migrated services to .NET 8, resolved security scan findings, and handled production incidents.",
      },
    ],
    stack: "C#, ASP.NET Core, LINQ, SignalR, SQL, Azure Functions, Azure DevOps",
  },
  {
    title: "Full-Stack Developer Intern",
    duration: "March 2025 – February 2026",
    intro: "Joined through the Associate Member Program, focusing on academic scoring workflows.",
    work: [
      {
        lead: "Copy Score: 30+ minutes down to under 10 seconds",
        text: "Batched heavy queries and swapped repeated searches for dictionary lookups.",
      },
      {
        lead: "Status-tracked score entry",
        text: "Gave teachers a clear view of submitted, pending, and upcoming scores—lifting productivity by about 40%.",
      },
      {
        lead: "Automated absence notifications",
        text: "Built and deployed the production cloud service that emails families about student absences.",
      },
      {
        lead: "Many-to-many data fixes",
        text: "Paired with senior engineers to trace and repair inconsistent records across linked tables.",
      },
    ],
    stack: "C#, ASP.NET Core Razor Pages, LINQ, JavaScript, SQL, Bootstrap, Azure DevOps",
  },
]

/** The four pieces of work told in full on the home page */
export const highlights = [
  {
    tab: "Copy Score",
    statement: "Copying student scores took 30+ minutes. I cut it to under 10 seconds.",
    text: ["Batched the heavy queries and replaced repeated searches with dictionary lookups."],
    role: roles[1],
  },
  {
    tab: "Score entry",
    statement: "Teachers see what’s submitted, pending, or upcoming—at a glance.",
    text: ["Status-tracked score entry that boosted teacher productivity by about 40%."],
    role: roles[1],
  },
  {
    tab: "Event payments",
    statement: "Outside guests can register and pay for school events end to end.",
    text: ["Built the approval steps, previewed Excel payment imports, and participant reports."],
    role: roles[0],
  },
  {
    tab: "Live queues",
    statement: "Staff call, recall, and route students across counters in real time.",
    text: ["Student-services queueing with live updates powered by SignalR."],
    role: roles[0],
  },
]

export const skills = [
  { name: "At BINUS", list: "C#, .NET, ASP.NET Core, LINQ, SQL, JavaScript, Git, Azure DevOps" },
  { name: "Personal builds", list: "TypeScript, React, Next.js, Python, PostgreSQL, Supabase, Electron, Tailwind CSS" },
  { name: "Picked up in 2026", list: "Rust, SignalR, MCP servers, computer vision, model fine-tuning, QGIS, Laravel" },
]

export const education = {
  degree: "B.Eng. in Computer Science (Global Class), Bina Nusantara University.",
  years: "2024 – 2028 (expected)",
  gpa: "3.75 / 4.00",
  coursework: [
    { href: "/Projects/km-flood-priority", name: "KM Flood Priority", course: "Geographic Information Systems" },
    { href: "/Projects/player-inactivity", name: "Will they play again?", course: "Data Mining" },
    { href: "#spring-catalog", name: "Spring Catalog", course: "Human-Computer Interaction" },
  ],
}
