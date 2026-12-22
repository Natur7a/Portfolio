import Image from "next/image"
import Link from "next/link"
import { notFound } from "next/navigation"
import Mark from "@/components/Mark"
import ProjectVisual from "@/components/visuals"
import { panels } from "@/data/panels"
import { projectHref, projectPages, projects } from "@/data/projects"
import { contact } from "@/data/site"

type Props = { params: Promise<{ slug: string }> }

export const dynamicParams = false

export function generateStaticParams() {
  return projectPages.map((project) => ({ slug: project.slug }))
}

export async function generateMetadata({ params }: Props) {
  const { slug } = await params
  const project = projectPages.find((item) => item.slug === slug)
  if (!project) return {}
  return { title: `${project.name} | Moses Handoyo`, description: project.summary }
}

export default async function ProjectPage({ params }: Props) {
  const { slug } = await params
  const project = projectPages.find((item) => item.slug === slug)
  if (!project) notFound()

  const panel = panels[project.visual]
  const surface = { ...panel, "--panel": panel.background } as React.CSSProperties
  const isPicture = project.visual === "kome" || project.visual === "flood"
  const index = projects.indexOf(project)
  const others = [1, 2].map((step) => projects[(index + step) % projects.length])
  const images = project.images ?? []
  const main = project.links[0]

  return (
    <main className="inner">
      <article className="inner-grid">
        <aside className="side">
          <Link href="/#projects" className="side-back" aria-label="Back to projects">
            ←
          </Link>
          <h1>{project.name}</h1>
          <dl className="mono">
            <div>
              <dt>Year</dt>
              <dd>{project.year}</dd>
            </div>
            <div>
              <dt>Built with</dt>
              <dd>{project.stack.join(", ")}</dd>
            </div>
          </dl>
          <p>{project.summary}</p>
          <p>{project.role}</p>
          {project.links.length > 0 && (
            <div className="side-links">
              {project.links.map((link) => (
                <a key={link.href} href={link.href} target="_blank" rel="noopener noreferrer" className="text-link">
                  {link.label}
                </a>
              ))}
            </div>
          )}
          <div className="side-more">
            <div className="rule" />
            <p className="mono">More projects</p>
            {others.map((other) => (
              <Link key={other.slug} href={projectHref(other)}>
                <i style={{ background: panels[other.visual].background }} />
                {other.name}
              </Link>
            ))}
          </div>
        </aside>

        <div className="boards">
          <div className="board board-name" style={surface}>
            <p className="case-name">
              {project.visual === "kome" && <Mark />}
              {project.name}
            </p>
          </div>
          <div className={`board ${isPicture ? "board-picture" : "board-drawing"}`} style={surface}>
            {isPicture ? (
              <ProjectVisual project={project} priority />
            ) : (
              <div>
                <ProjectVisual project={project} />
              </div>
            )}
          </div>
          {project.rice && (
            <p className="board board-fact">
              <b>{project.rice.text}</b> <span>{project.rice.meaning}</span>
            </p>
          )}
          {project.sections.map((section, i) => (
            <div key={section.title} className="contents">
              <section className="board board-text">
                <h2>{section.title}</h2>
                <div>
                  {section.paragraphs.map((paragraph) => (
                    <p key={paragraph}>{paragraph}</p>
                  ))}
                </div>
              </section>
              {images[i] && (
                <figure className="board">
                  <div className="board-shot">
                    <Image
                      src={images[i].src}
                      alt={images[i].alt}
                      width={images[i].width}
                      height={images[i].height}
                      sizes={images[i].narrow ? "440px" : "(min-width: 900px) 800px, 94vw"}
                      style={images[i].narrow ? { width: "min(440px, 100%)" } : undefined}
                    />
                  </div>
                  <figcaption>{images[i].caption}</figcaption>
                </figure>
              )}
            </div>
          ))}
        </div>
      </article>
      <a
        className="dock"
        href={main ? main.href : `mailto:${contact.email}`}
        {...(main && { target: "_blank", rel: "noopener noreferrer" })}
      >
        <span className="text-link">{main ? main.label : "Email me"}</span>
        <Image src="/profile.jpg" alt="" width={60} height={60} />
      </a>
    </main>
  )
}
