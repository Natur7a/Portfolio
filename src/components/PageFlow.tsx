"use client"

import { usePathname, useRouter } from "next/navigation"
import { useEffect, useRef } from "react"
import { soundWave } from "./sound"

const points = 28

/** The edge of a wave crossing the screen. Progress 0 is below the bottom, 1 is above the top. */
function crest(progress: number, time: number, phase: number) {
  const swell = Math.sin(Math.PI * Math.min(1, Math.max(0, progress))) * 9 + 1
  const base = 112 - progress * 124
  return Array.from({ length: points + 1 }, (_, i) => {
    const x = i / points
    const y =
      base +
      Math.sin(x * 5.2 + time * 2.6 + phase) * swell * 0.62 +
      Math.sin(x * 11.5 - time * 3.7 + phase * 2) * swell * 0.26 +
      Math.sin(x * 23 + time * 5.5) * swell * 0.08
    return [x * 100, y] as const
  })
}

function body(front: number, back: number, time: number, phase: number) {
  const top = crest(front, time, phase)
  const bottom = crest(back, time * 0.9, phase + 1.7).reverse()
  return `M${[...top, ...bottom].map(([x, y]) => `${x.toFixed(2)} ${y.toFixed(2)}`).join("L")}Z`
}

const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)

/** Going to another page sends a wave up the screen. The new page is under it when it passes. */
export default function PageFlow() {
  const router = useRouter()
  const pathname = usePathname()
  const svgRef = useRef<SVGSVGElement>(null)
  const state = useRef({ covering: false, frame: 0 })

  const run = (from: "cover" | "clear", done?: () => void) => {
    const svg = svgRef.current
    if (!svg) return done?.()
    const paths = svg.querySelectorAll("path")
    const start = performance.now()
    cancelAnimationFrame(state.current.frame)
    svg.style.display = "block"
    const tick = (now: number) => {
      const seconds = (now - start) / 1000
      let last = 0
      paths.forEach((path, i) => {
        const t = Math.min(1, Math.max(0, (seconds - (from === "cover" ? i : 2 - i) * 0.09) / 0.8))
        last = i === (from === "cover" ? 2 : 0) ? t : last
        const e = ease(t)
        path.setAttribute("d", from === "cover" ? body(e, -0.1, seconds, i * 0.8) : body(1.1, e, seconds + 1, i * 0.8))
      })
      if (last < 1) state.current.frame = requestAnimationFrame(tick)
      else {
        if (from === "clear") svg.style.display = "none"
        done?.()
      }
    }
    state.current.frame = requestAnimationFrame(tick)
  }

  useEffect(() => {
    if (!state.current.covering) return
    state.current.covering = false
    // Two frames, so the new page has painted before the water leaves
    requestAnimationFrame(() => requestAnimationFrame(() => run("clear")))
  }, [pathname])

  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
      const link = (event.target as Element).closest?.("a")
      if (!link || link.target || link.hasAttribute("download") || link.origin !== location.origin) return
      if (link.pathname === location.pathname || /\.\w+$/.test(link.pathname)) return
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) return
      event.preventDefault()
      if (state.current.covering) return
      state.current.covering = true
      const href = link.pathname + link.search + link.hash
      router.prefetch(href)
      soundWave()
      run("cover", () => router.push(href))
    }
    // Capture on window, so this runs before next/link
    window.addEventListener("click", onClick, true)
    return () => window.removeEventListener("click", onClick, true)
  }, [router])

  return (
    <svg ref={svgRef} className="flow" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
      <path fill="#9fadbc" />
      <path fill="#4d6075" />
      <path fill="#05070a" />
    </svg>
  )
}
