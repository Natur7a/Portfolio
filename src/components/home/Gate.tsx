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
  const mark = gate.querySelector(".emblem")?.getBoundingClientRect()
  const x = mark ? mark.left + mark.width / 2 : width / 2
  const y = mark ? mark.top + mark.height / 2 : height * 0.43
  const reach = Math.hypot(Math.max(x, width - x), Math.max(y, height - y)) * 1.3
  dispatchEvent(new CustomEvent("gate:enter", { detail: { x, y } }))
  const tick = (now: number) => {
    if (!gate.isConnected) return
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
  const ref = useRef<HTMLDialogElement>(null)

  const enter = (withSound: boolean) => {
    const root = document.documentElement
    const gate = ref.current
    if (root.dataset.gate !== "open" || !gate) return
    if (withSound) setSound(true)
    try {
      sessionStorage.setItem("entered", "1")
    } catch {}
    root.dataset.gate = "leaving"
    openUp(gate, () => {
      gate.close()
      delete root.dataset.gate
      document.querySelector<HTMLButtonElement>(".nav-toggle")?.focus({ preventScroll: true })
    })
  }

  useEffect(() => {
    const gate = ref.current
    const root = document.documentElement
    if (!gate || root.dataset.gate !== "open") return
    // The native modal keeps the long page behind it inert during the reveal.
    gate.showModal()
    return () => {
      gate.close()
      if (root.dataset.gate === "leaving") delete root.dataset.gate
    }
  }, [])

  return (
    <dialog
      ref={ref}
      className="gate"
      aria-label="Enter Moses Handoyo's portfolio"
      onCancel={(event) => {
        event.preventDefault()
        enter(false)
      }}
      onKeyDown={(event) => {
        if (event.key !== "Tab") return
        const buttons = event.currentTarget.querySelectorAll("button")
        const first = buttons[0]
        const last = buttons[buttons.length - 1]
        if (event.target === (event.shiftKey ? first : last)) {
          event.preventDefault()
          const next = event.shiftKey ? last : first
          next.focus()
        }
      }}
    >
      <div className="gate-top mono">
        <Barcode text="MOSES HANDOYO" />
        <p>
          <span>Portfolio</span>
          <span>2026</span>
        </p>
      </div>
      <Emblem words={["MOSES HANDOYO", "BUILDING KOME"]} />
      <p className="gate-line">Moses Handoyo. Ex-BINUS engineer, now building Kome.</p>
      <button className="gate-enter mono" onClick={() => enter(true)}>
        Enter with sound <span aria-hidden="true">→</span>
      </button>
      <button className="gate-quiet mono" onClick={() => enter(false)}>
        Enter without sound
      </button>
    </dialog>
  )
}
