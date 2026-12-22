"use client"

import { useEffect, useState } from "react"
import Mark from "../Mark"

const pictures = ["amalfi", "anime", "dusk", "neon"]
const windows = "M3 3h12.4v12.4H3zM16.6 3H29v12.4H16.6zM3 16.6h12.4V29H3zM16.6 16.6H29V29H16.6z"

/** The small frames set into the headline: pictures going in, and the desktop they come out on */
export default function Chip({ kind }: { kind: "picture" | "desktop" }) {
  const [index, setIndex] = useState(0)
  const count = kind === "picture" ? pictures.length : 2

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const timer = setInterval(() => scrollY < 10 && setIndex((i) => (i + 1) % count), kind === "picture" ? 1900 : 2600)
    return () => clearInterval(timer)
  }, [count, kind])

  return (
    <span className={`chip chip-${kind}`} data-chip={kind === "desktop" ? "round" : "square"} aria-hidden="true">
      {kind === "picture" ? (
        pictures.map((name, i) => (
          // Also drawn into the headline canvas, so it must stay a plain image
          // eslint-disable-next-line @next/next/no-img-element
          <img key={name} src={`/looks/${name}.webp`} alt="" data-shown={i === index} />
        ))
      ) : (
        <>
          <svg viewBox="0 0 32 32" data-shown={index === 0}>
            <path d={windows} fill="currentColor" />
          </svg>
          <Mark data-shown={index === 1} />
        </>
      )}
    </span>
  )
}
