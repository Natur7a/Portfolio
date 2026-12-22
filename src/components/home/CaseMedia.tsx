"use client"

import { useEffect, useRef, useState } from "react"

type Props = { frames: React.ReactNode[]; background: string; color: string }

/** Frames of one project. Each new frame fills the panel from the bottom, like water. */
export default function CaseMedia({ frames, background, color }: Props) {
  const ref = useRef<HTMLDivElement>(null)
  const [{ now, before }, setFrame] = useState({ now: 0, before: -1 })

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return
    let visible = false
    const observer = new IntersectionObserver(([entry]) => (visible = entry.isIntersecting), { threshold: 0.4 })
    if (ref.current) observer.observe(ref.current)
    const timer = setInterval(() => {
      if (visible) setFrame(({ now }) => ({ now: (now + 1) % frames.length, before: now }))
    }, 2800)
    return () => {
      observer.disconnect()
      clearInterval(timer)
    }
  }, [frames.length])

  return (
    <div ref={ref} className="case-media" style={{ background, color, "--panel": background } as React.CSSProperties}>
      {frames.map((frame, i) => (
        <div
          key={i}
          className="case-frame"
          data-state={i === now ? (before < 0 ? "rest" : "now") : i === before ? "before" : "off"}
          style={{ background }}
        >
          {frame}
        </div>
      ))}
    </div>
  )
}
