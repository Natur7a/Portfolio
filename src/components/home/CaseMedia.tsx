"use client"

import { useEffect, useRef, useState } from "react"

type Props = { frames: React.ReactNode[]; background: string; color: string }

/** Frames of one project. Each new frame fills the panel from the bottom, like water. */
export default function CaseMedia({ frames, background, color }: Props) {
  const ref = useRef<HTMLDivElement>(null)
  const [{ now, before }, setFrame] = useState({ now: 0, before: -1 })

  useEffect(() => {
    const panel = ref.current
    if (!panel || matchMedia("(prefers-reduced-motion: reduce)").matches) return
    let timer: number | undefined
    const advance = () => {
      // Sticky panels can still intersect the viewport under another card.
      if (document.hidden || panel.closest("[data-receding]")) return
      setFrame(({ now }) => ({ now: (now + 1) % frames.length, before: now }))
    }
    const observer = new IntersectionObserver(([entry]) => {
      clearInterval(timer)
      if (entry.intersectionRatio >= 0.4) timer = window.setInterval(advance, 2800)
    }, { threshold: 0.4 })
    observer.observe(panel)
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
