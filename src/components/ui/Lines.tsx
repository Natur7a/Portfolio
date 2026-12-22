"use client"

import { useEffect, useId, useRef } from "react"

type Props = { lines: React.ReactNode[]; as?: "h1" | "h2" | "h3" | "p"; className?: string }

/** A headline that surfaces: it arrives bent by water and settles into straight type */
export default function Lines({ lines, as: Tag = "h2", className = "" }: Props) {
  const ref = useRef<HTMLHeadingElement>(null)
  const id = `ripple${useId().replace(/\W/g, "")}`

  useEffect(() => {
    const element = ref.current
    if (!element) return
    const bend = document.querySelector(`#${id} feDisplacementMap`)
    let frame = 0
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        observer.disconnect()
        element.dataset.seen = "true"
        if (!bend || matchMedia("(prefers-reduced-motion: reduce)").matches) return
        const start = performance.now()
        element.style.filter = `url(#${id})`
        const settle = (now: number) => {
          const t = Math.min(1, (now - start) / 1700)
          const swell = Math.pow(1 - t, 3) * (1 + 0.35 * Math.sin(t * 14))
          bend.setAttribute("scale", (swell * 150).toFixed(1))
          if (t < 1) frame = requestAnimationFrame(settle)
          else element.style.filter = ""
        }
        frame = requestAnimationFrame(settle)
      },
      { threshold: 0.25 },
    )
    observer.observe(element)
    return () => {
      observer.disconnect()
      cancelAnimationFrame(frame)
    }
  }, [id])

  return (
    <>
      <svg className="defs" aria-hidden="true">
        <filter id={id} x="-10%" y="-30%" width="120%" height="160%" colorInterpolationFilters="sRGB">
          <feTurbulence type="fractalNoise" baseFrequency="0.005 0.022" numOctaves="2" seed="4" />
          <feDisplacementMap in="SourceGraphic" scale="0" xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </svg>
      <Tag ref={ref} className={`lines ${className}`}>
        {lines.map((line, i) => (
          <span key={i} className="line" style={{ "--i": i } as React.CSSProperties}>
            {line}{" "}
          </span>
        ))}
      </Tag>
    </>
  )
}
