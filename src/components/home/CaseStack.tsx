"use client"

import { useEffect, useRef } from "react"

/** Cards pile up while scrolling. A covered card sinks back and goes out of focus. */
export default function CaseStack({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLOListElement>(null)

  useEffect(() => {
    const list = ref.current
    if (!list || matchMedia("(prefers-reduced-motion: reduce)").matches) return
    let frame = 0
    const update = () => {
      frame = 0
      const cards = [...list.children] as HTMLElement[]
      const tops = cards.map((card) => card.getBoundingClientRect().top)
      cards.forEach((card, i) => {
        const inner = card.firstElementChild as HTMLElement
        const next = tops[i + 1]
        const covered = next === undefined ? 0 : Math.min(1, Math.max(0, 1 - (next - tops[i]) / card.offsetHeight))
        inner.style.transform = covered ? `translateY(${-covered * 22}px) scale(${1 - covered * 0.075})` : ""
        inner.style.filter = covered > 0.02 && covered < 1 ? `blur(${(covered * 7).toFixed(1)}px)` : ""
        inner.style.visibility = covered === 1 ? "hidden" : ""
      })
    }
    const onScroll = () => (frame ||= requestAnimationFrame(update))
    addEventListener("scroll", onScroll, { passive: true })
    update()
    return () => {
      removeEventListener("scroll", onScroll)
      cancelAnimationFrame(frame)
    }
  }, [])

  return (
    <ol ref={ref} className="cases">
      {children}
    </ol>
  )
}
