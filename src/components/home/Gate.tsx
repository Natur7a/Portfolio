"use client"

import { useEffect, useRef } from "react"
import Emblem from "../Emblem"
import { setSound } from "../sound"

// Code 39, so the bars at the top really are the name
const code39: Record<string, string> = {
  A: "wnnnnwnnw", D: "nnnnwwnnw", E: "wnnnwwnnn", H: "wnnnnwwnn", M: "wnwnnnnwn", N: "nnnnwnnww",
  O: "wnnnwnnwn", S: "nnwnnnwwn", Y: "wwnnwnnnn", " ": "nwwnnnwnn", "*": "nwnnwnwnn",
}

function Barcode({ text }: { text: string }) {
  let x = 0
  const bars: { x: number; w: number }[] = []
  for (const character of `*${text}*`) {
    ;[...code39[character]].forEach((size, i) => {
      const w = size === "w" ? 2.5 : 1
      if (i % 2 === 0) bars.push({ x, w })
      x += w
    })
    x += 1
  }
  return (
    <svg viewBox={`0 0 ${x} 24`} preserveAspectRatio="none" className="barcode" aria-hidden="true">
      {bars.map((bar) => (
        <rect key={bar.x} x={bar.x} width={bar.w} height="24" fill="currentColor" />
      ))}
    </svg>
  )
}

/** Cuts a hole with a rolling edge out of the entrance and lets it run past the corners */
function openUp(gate: HTMLElement, done: () => void) {
  const start = performance.now()
  const width = innerWidth
  const height = innerHeight
  const x = width / 2
  const y = height * 0.43
  const reach = Math.hypot(width, height) * 0.72
  const tick = (now: number) => {
    const t = Math.min(1, (now - start) / 1500)
    const radius = Math.pow(t, 2.1) * reach
    const swell = Math.min(1, radius / 160) * (0.1 + 0.05 * (1 - t))
    const edge = Array.from({ length: 96 }, (_, i) => {
      const a = (i / 96) * Math.PI * 2
      const r = radius * (1 + swell * (Math.sin(a * 3 + t * 5) + 0.6 * Math.sin(a * 5 - t * 8) + 0.35 * Math.sin(a * 8 + t * 11)))
      return `${(x + Math.cos(a) * r).toFixed(1)} ${(y + Math.sin(a) * r).toFixed(1)}`
    })
    gate.style.clipPath = `path(evenodd, "M0 0H${width}V${height}H0ZM${edge.join("L")}Z")`
    if (t < 1) requestAnimationFrame(tick)
    else done()
  }
  requestAnimationFrame(tick)
}

export default function Gate() {
  const ref = useRef<HTMLDivElement>(null)

  const enter = (withSound: boolean) => {
    const root = document.documentElement
    if (root.dataset.gate !== "open") return
    if (withSound) setSound(true)
    try {
      sessionStorage.setItem("entered", "1")
    } catch {}
    root.dataset.gate = "leaving"
    dispatchEvent(new Event("gate:enter"))
    if (ref.current) openUp(ref.current, () => delete root.dataset.gate)
  }

  useEffect(() => {
    if (document.documentElement.dataset.gate !== "open") return
    ref.current?.querySelector("button")?.focus({ preventScroll: true })
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && enter(false)
    addEventListener("keydown", onKey)
    return () => removeEventListener("keydown", onKey)
  }, [])

  return (
    <div ref={ref} className="gate" role="dialog" aria-modal="true" aria-label="Enter Moses Handoyo's portfolio">
      <div className="gate-top mono">
        <Barcode text="MOSES HANDOYO" />
        <p>
          <span>Portfolio</span>
          <span>2026</span>
        </p>
      </div>
      <Emblem words={["MOSES HANDOYO", "BUILDING KOME"]} />
      <p className="gate-line">Moses Handoyo. Ex-software engineer, building Kome.</p>
      <button className="gate-enter mono" onClick={() => enter(true)}>
        Enter with sound <span aria-hidden="true">→</span>
      </button>
      <button className="gate-quiet mono" onClick={() => enter(false)}>
        Enter without sound
      </button>
    </div>
  )
}
