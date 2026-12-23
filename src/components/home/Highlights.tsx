"use client"

import Image from "next/image"
import { useEffect, useRef, useState } from "react"
import { highlights } from "@/data/work"
import Label from "../ui/Label"

const hold = 9000

export default function Highlights() {
  const ref = useRef<HTMLElement>(null)
  const [index, setIndex] = useState(0)
  const [playing, setPlaying] = useState(false)
  const item = highlights[index]
  const go = (step: number) => setIndex((i) => (i + step + highlights.length) % highlights.length)

  useEffect(() => {
    if (!ref.current || matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const observer = new IntersectionObserver(([entry]) => setPlaying(entry.isIntersecting), { threshold: 0.4 })
    observer.observe(ref.current)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (!playing) return
    const timer = setTimeout(() => setIndex((i) => (i + 1) % highlights.length), hold)
    return () => clearTimeout(timer)
  }, [playing, index])

  return (
    <section id="work" ref={ref} className="light told">
      <Label
        number={2}
        aside={
          <p className="mono stepper">
            <button onClick={() => go(-1)} aria-label="Previous">‹</button>
            {index + 1}/{highlights.length}
            <button onClick={() => go(1)} aria-label="Next">›</button>
          </p>
        }
      >
        BINUS IT Division
      </Label>
      <div className="tabs" data-playing={playing}>
        {highlights.map((entry, i) => (
          <button key={entry.tab} aria-pressed={i === index} onClick={() => setIndex(i)}>
            {i === index && <span key={index} className="tab-time" style={{ animationDuration: `${hold}ms` }} />}
            {entry.tab}
          </button>
        ))}
      </div>
      <div className="told-statement">
        <Image
          src="/profile.jpg"
          alt="Moses smiling in a toy shop, holding a giant corgi plush on top of their head"
          width={814}
          height={1033}
          sizes="206px"
        />
        <p key={item.tab} className="big-text surfacing">
          {item.statement}
        </p>
      </div>
      <div key={item.tab} className="told-notes surfacing">
        <p>
          {item.role.title}
          <span>{item.role.duration}</span>
        </p>
        <p>{item.text}</p>
        <p className="told-link">
          <a href="#roles" className="text-link">
            Full role details
          </a>
        </p>
      </div>
    </section>
  )
}
