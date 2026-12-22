"use client"

import { useEffect, useRef } from "react"

/** A covered card recedes and fades as the next one takes its place. */
export default function CaseStack({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLOListElement>(null)

  useEffect(() => {
    const list = ref.current
    if (!list) return
    const cards = Array.from(list.querySelectorAll<HTMLElement>(":scope > li"))
    if (cards.length < 2) return
    const layers = cards.slice(0, -1).map((card) => ({
      inner: card.firstElementChild as HTMLElement,
      depth: 0,
    }))
    let frame = 0
    const update = () => {
      frame = 0
      // Read every sticky position before writing any styles. CSS disables
      // stacking on short screens and when reduced motion is requested.
      const style = getComputedStyle(cards[0])
      const pin = parseFloat(style.top)
      const boxes = style.position === "sticky" ? cards.map((card) => card.getBoundingClientRect()) : []
      layers.forEach((layer, i) => {
        const box = boxes[i]
        // Keep earlier cards tucked away when the whole stack scrolls out.
        // Round away the fractional pixel left by a jump to an anchor.
        const gap = box ? boxes[i + 1].top - Math.max(pin, box.top) : 0
        const depth = !box || gap >= box.height - 1 ? 0 : gap <= 1 ? 1 : 1 - gap / box.height
        if (layer.depth === depth) return
        const { inner } = layer
        layer.depth = depth
        inner.toggleAttribute("data-receding", depth > 0.12)
        inner.style.transform = depth ? `translate3d(0,${-depth * 22}px,0) scale(${1 - depth * 0.075})` : ""
        inner.style.opacity = depth ? String(1 - depth ** 2) : ""
        inner.style.visibility = depth === 1 ? "hidden" : ""
      })
    }
    const schedule = () => (frame ||= requestAnimationFrame(update))
    const resize = new ResizeObserver(schedule)
    cards.forEach((card) => resize.observe(card))
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        addEventListener("scroll", schedule, { passive: true })
        schedule()
      } else removeEventListener("scroll", schedule)
    })
    observer.observe(list)
    update()
    return () => {
      observer.disconnect()
      resize.disconnect()
      removeEventListener("scroll", schedule)
      cancelAnimationFrame(frame)
    }
  }, [])

  return (
    <ol ref={ref} className="cases">
      {children}
    </ol>
  )
}
