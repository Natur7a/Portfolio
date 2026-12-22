"use client"

import { usePathname, useRouter } from "next/navigation"
import { useEffect, useRef } from "react"
import { soundWave } from "./sound"

const points = 28
const duration = 380
const stagger = 40

/** Only the moving edge needs a curve. The other edge stays outside the viewport. */
function wave(progress: number, time: number, phase: number, covering: boolean) {
  const swell = Math.sin(Math.PI * progress) * 9 + 1
  const base = 112 - progress * 124
  const edge = covering ? 112 : -12
  let path = `M0 ${edge}`
  for (let i = 0; i <= points; i++) {
    const x = i / points
    const y =
      base +
      Math.sin(x * 5.2 + time * 2.6 + phase) * swell * 0.62 +
      Math.sin(x * 11.5 - time * 3.7 + phase * 2) * swell * 0.26 +
      Math.sin(x * 23 + time * 5.5) * swell * 0.08
    path += `L${(x * 100).toFixed(2)} ${y.toFixed(2)}`
  }
  return `${path}L100 ${edge}Z`
}

/** Going to another page sends a wave up the screen. The new page is under it when it passes. */
export default function PageFlow() {
  const router = useRouter()
  const pathname = usePathname()
  const svgRef = useRef<SVGSVGElement>(null)
  const state = useRef({ covering: false, frame: 0, timeout: 0 })

  const run = (from: "cover" | "clear", done?: () => void) => {
    const svg = svgRef.current
    if (!svg) return done?.()
    const paths = svg.querySelectorAll("path")
    const covering = from === "cover"
    const total = duration + (paths.length - 1) * stagger
    const start = performance.now()
    cancelAnimationFrame(state.current.frame)
    svg.style.display = "block"
    const tick = (now: number) => {
      const elapsed = now - start
      paths.forEach((path, i) => {
        const order = covering ? i : paths.length - 1 - i
        const t = Math.min(1, Math.max(0, (elapsed - order * stagger) / duration))
        const eased = t * t * (3 - 2 * t)
        path.setAttribute("d", wave(eased, elapsed / 500, i * 0.8, covering))
      })
      if (elapsed < total) state.current.frame = requestAnimationFrame(tick)
      else {
        if (!covering) svg.style.display = "none"
        done?.()
      }
    }
    state.current.frame = requestAnimationFrame(tick)
  }

  useEffect(() => {
    if (!state.current.covering) return
    state.current.covering = false
    clearTimeout(state.current.timeout)
    // The new route has committed. The wave starts moving on the next frame.
    run("clear")
  }, [pathname])

  useEffect(() => {
    const transition = state.current
    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
      const link = (event.target as Element).closest?.("a")
      if (!link || link.target || link.hasAttribute("download") || link.origin !== location.origin) return
      if (link.pathname === location.pathname || /\.\w+$/.test(link.pathname)) return
      event.preventDefault()
      if (transition.covering) return
      const href = link.pathname + link.search + link.hash
      // Keep the shared audio context even for plain menu anchors.
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
        router.push(href)
        return
      }
      transition.covering = true
      router.prefetch(href)
      soundWave()
      run("cover", () => {
        // An interrupted navigation must not leave the whole site covered.
        transition.timeout = window.setTimeout(() => {
          transition.covering = false
          run("clear")
        }, 4000)
        router.push(href)
      })
    }
    // Capture on window, so this runs before next/link
    window.addEventListener("click", onClick, true)
    return () => {
      window.removeEventListener("click", onClick, true)
      cancelAnimationFrame(transition.frame)
      clearTimeout(transition.timeout)
    }
  }, [router])

  return (
    <svg ref={svgRef} className="flow" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
      <path fill="#9fadbc" />
      <path fill="#4d6075" />
      <path fill="#05070a" />
    </svg>
  )
}
