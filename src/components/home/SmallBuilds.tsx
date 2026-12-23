"use client"

import { useEffect, useState } from "react"
import { smallProjects } from "@/data/projects"
import Label from "../ui/Label"
import Lines from "../ui/Lines"
import { sketches } from "./sketches"

const count = smallProjects.length

export default function SmallBuilds() {
  const [index, setIndex] = useState(0)
  const go = (step: number) => setIndex((i) => (i + step + count) % count)

  useEffect(() => {
    // Links like #trackora open that card
    const open = () => {
      const found = smallProjects.findIndex((project) => `#${project.id}` === location.hash)
      if (found < 0) return
      setIndex(found)
      document.getElementById("more-cards")?.scrollIntoView({ block: "center" })
    }
    open()
    addEventListener("hashchange", open)
    return () => removeEventListener("hashchange", open)
  }, [])

  const offset = (i: number) => {
    const raw = (i - index + count) % count
    return raw > count / 2 ? raw - count : raw
  }

  return (
    <section id="more" className="dark-section">
      <Label number={4}>Smaller builds</Label>
      <Lines className="huge" lines={["Plus nine", "smaller builds."]} />
      <div id="more-cards" className="fan" role="group" aria-roledescription="carousel" aria-label="Smaller builds">
        {smallProjects.map((project, i) => {
          const at = offset(i)
          return (
            <article
              key={project.id}
              className="fan-card"
              inert={at !== 0}
              data-near={Math.abs(at) <= 2}
              style={{ "--at": at, "--far": Math.abs(at), zIndex: 10 - Math.abs(at) } as React.CSSProperties}
            >
              <svg viewBox="0 0 400 225" className="fan-art" aria-hidden="true">
                {sketches[project.id]}
              </svg>
              <div className="fan-head">
                <span className="case-number">({String(i + 1).padStart(2, "0")})</span>
                <h3>{project.name}</h3>
              </div>
              <p>{project.summary}</p>
              <p className="fan-part">{project.role}</p>
              <div className="fan-foot">
                <span className="mono">{project.stack}</span>
                {project.link && (
                  <a href={project.link.href} target="_blank" rel="noopener noreferrer" className="text-link">
                    {project.link.label}
                  </a>
                )}
              </div>
            </article>
          )
        })}
        <button className="fan-side fan-prev" onClick={() => go(-1)} tabIndex={-1} aria-hidden="true" />
        <button className="fan-side fan-next" onClick={() => go(1)} tabIndex={-1} aria-hidden="true" />
      </div>
      <p className="mono stepper fan-steps">
        <button onClick={() => go(-1)} aria-label="Previous build">‹</button>
        <span aria-live="polite">
          {index + 1}/{count}
        </span>
        <button onClick={() => go(1)} aria-label="Next build">›</button>
      </p>
    </section>
  )
}
