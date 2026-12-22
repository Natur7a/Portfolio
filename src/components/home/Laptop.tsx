"use client"

import Image from "next/image"
import { useEffect, useRef } from "react"
import { komeDownload } from "@/data/site"

/** A laptop whose lid follows the scroll, with a real Kome desktop on it */
export default function Laptop() {
  const ref = useRef<HTMLAnchorElement>(null)

  useEffect(() => {
    const element = ref.current
    if (!element) return
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      element.style.setProperty("--open", "1")
      return
    }
    let frame = 0
    const update = () => {
      frame = 0
      const top = element.getBoundingClientRect().top
      const t = Math.min(1, Math.max(0, (innerHeight * 0.86 - top) / (innerHeight * 0.4)))
      element.style.setProperty("--open", String(1 - Math.pow(1 - t, 2)))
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
    <a ref={ref} href={komeDownload} target="_blank" rel="noopener noreferrer" className="laptop">
      <span className="laptop-body">
        <span className="laptop-lid">
          <span className="laptop-screen">
            <Image src="/projects/kome-desktop.webp" alt="" width={1600} height={1000} sizes="400px" />
          </span>
          <span className="laptop-back" />
        </span>
        <span className="laptop-base">
          <i />
        </span>
      </span>
      <span className="laptop-note">
        <svg viewBox="0 0 120 60" aria-hidden="true">
          <path
            d="M116 6C112 34 84 40 78 26S96 10 92 30 52 58 8 40M18 30 8 40l13 7"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        <span className="text-link">Download Kome</span>
      </span>
    </a>
  )
}
