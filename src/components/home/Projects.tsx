import Image from "next/image"
import Link from "next/link"
import { panels } from "@/data/panels"
import { projectHref, projects, type Project } from "@/data/projects"
import Emblem from "../Emblem"
import Mark from "../Mark"
import Label from "../ui/Label"
import Lines from "../ui/Lines"
import ProjectVisual from "../visuals"
import CaseMedia from "./CaseMedia"
import CaseStack from "./CaseStack"

function frames(project: Project) {
  const isPicture = project.visual === "kome" || project.visual === "flood"
  const shots = (project.images ?? [])
    .filter((image) => !image.narrow)
    .map((image) => (
      <Image key={image.src} src={image.src} alt={image.alt} fill sizes="(min-width: 900px) 60vw, 94vw" className="object-cover" />
    ))
  return [
    <p key="name" className="case-name">
      {project.visual === "kome" && <Mark />}
      {project.name}
    </p>,
    <div key="drawn" className={isPicture ? "case-picture" : "case-drawing"}>
      <div>
        <ProjectVisual project={project} />
      </div>
    </div>,
    ...shots,
  ]
}

export default function Projects() {
  return (
    <section id="projects" className="light works">
      <Label number={1}>Selected projects</Label>
      <Lines className="huge to-right" lines={["Things I built", "alone and", "with teams."]} />
      <div className="works-turn">
        <Emblem words={["MOSES HANDOYO", "PROJECTS 2026"]} />
        <a href="#kome" className="mono">
          View projects ↓
        </a>
      </div>
      <CaseStack>
        {projects.map((project, i) => (
          <li key={project.slug} id={project.slug}>
            <article className="case">
              <CaseMedia frames={frames(project)} {...panels[project.visual]} />
              <div className="case-text">
                <span className="case-number">({String(i + 1).padStart(2, "0")})</span>
                <h3 className="case-title">{project.summary}</h3>
                <Link
                  href={projectHref(project)}
                  className="text-link"
                  aria-label={`${project.name}: ${project.href ? "read the paper" : "see the project"}`}
                >
                  {project.href ? "Read the paper" : "See the project"}
                </Link>
                <div className="case-part">
                  <svg viewBox="0 0 40 40" aria-hidden="true">
                    <path d="M1 1l38 38M39 6v33H6" fill="none" stroke="currentColor" />
                  </svg>
                  <p>{project.role}</p>
                </div>
              </div>
            </article>
          </li>
        ))}
      </CaseStack>
    </section>
  )
}
