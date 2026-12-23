import { articles } from "@/data/articles"
import { projects, smallProjects } from "@/data/projects"
import { contact } from "@/data/site"
import { education, roles, skills } from "@/data/work"

export const dynamic = "force-static"

/** The whole site as plain text, from the same data the pages use */
export function GET() {
  const text = [
    "# Moses Handoyo",
    "Former BINUS software engineer building Kome, a Windows app that turns one image into a matching desktop.",
    `Email: ${contact.email}`,
    ...contact.social.map((item) => `${item.label}: ${item.href}`),
    "\n## Projects",
    ...projects.map((project) =>
      [
        `\n### ${project.name} (${project.year})`,
        project.summary,
        project.role,
        `Stack: ${project.stack.join(", ")}`,
        ...project.links.map((link) => `${link.label}: ${link.href}`),
        ...project.sections.map((section) => `${section.title}. ${section.paragraphs.join(" ")}`),
      ].join("\n"),
    ),
    "\n## Smaller builds",
    ...smallProjects.map((item) => `- ${item.name} (${item.year}): ${item.summary} ${item.role} ${item.stack}.`),
    "\n## Experience — Bina Nusantara IT Division",
    ...roles.map((role) =>
      [`\n### ${role.title}, ${role.duration}`, role.intro, ...role.work.map((item) => `- ${item.lead}. ${item.text}`), role.stack].join("\n"),
    ),
    "\n## Education",
    `${education.degree} ${education.years}. GPA ${education.gpa}.`,
    "\n## Stack & tools",
    ...skills.map((group) => `- ${group.name}: ${group.list}`),
    "\n## Research",
    ...articles.map((article) => `${article.title} (${article.year}). ${article.summary}`),
  ].join("\n")
  return new Response(text, { headers: { "Content-Type": "text/plain; charset=utf-8" } })
}
