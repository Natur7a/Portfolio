"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useEffect, useRef, useState, useSyncExternalStore } from "react"
import { contact } from "@/data/site"
import Mark from "./Mark"
import { onSoundChange, setSound, soundIsOn } from "./sound"

const items = [
  { href: "/#projects", label: "Projects" },
  { href: "/#work", label: "Work" },
  { href: "/#more", label: "Smaller builds" },
  { href: "/#education", label: "Education" },
  { href: "/Research/ai-driven-code-sustainability", label: "Research" },
]

export default function Nav() {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)
  const toggle = useRef<HTMLButtonElement>(null)
  const sound = useSyncExternalStore(onSoundChange, soundIsOn, () => false)

  useEffect(() => {
    // Inner pages are dark all the way down. The home page sets its own tone as the water moves.
    if (pathname !== "/") document.documentElement.dataset.tone = "dark"
  }, [pathname])

  useEffect(() => {
    if (!open) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return
      setOpen(false)
      toggle.current?.focus({ preventScroll: true })
    }
    const onDown = (event: PointerEvent) => !(event.target as Element).closest(".nav") && setOpen(false)
    addEventListener("keydown", onKey)
    addEventListener("pointerdown", onDown)
    return () => {
      removeEventListener("keydown", onKey)
      removeEventListener("pointerdown", onDown)
    }
  }, [open])

  return (
    <header
      className="nav"
      data-open={open}
      onBlur={(event) => {
        if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setOpen(false)
      }}
    >
      <div className="nav-bar">
        <button ref={toggle} className="nav-toggle mono" aria-expanded={open} aria-controls="menu" onClick={() => setOpen(!open)}>
          <span className="nav-lines" aria-hidden="true" />
          <span className="nav-word">{open ? "Close" : "Menu"}</span>
        </button>
        <Link href="/" className="nav-name" onClick={() => setOpen(false)}>
          <Mark /> Moses Handoyo
        </Link>
        <div className="nav-side">
          <button
            className="nav-sound"
            aria-pressed={sound}
            aria-label="Sound"
            title={sound ? "Mute sound" : "Turn on sound"}
            onClick={() => setSound(!sound)}
          >
            {sound ? (
              <><i /><i /><i /><i /></>
            ) : (
              <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
                <path d="M2 7h3l4-3.5v11L5 11H2zM12 7l4 4m0-4-4 4" fill="none" stroke="currentColor" strokeWidth="1.35" />
              </svg>
            )}
          </button>
          <a href={`mailto:${contact.email}`} className="nav-mail" aria-label="Email Moses">
            <svg viewBox="0 0 18 12" aria-hidden="true"><path d="M.6.6h16.8v10.8H.6zM.6.6 9 6.6 17.4.6" fill="none" stroke="currentColor" strokeWidth="1.2" /></svg>
          </a>
        </div>
      </div>
      <div id="menu" className="nav-menu" data-lenis-prevent inert={!open}>
        <nav aria-label="Main">
          {items.map((item, i) => (
            <a key={item.href} href={item.href} onClick={() => setOpen(false)} style={{ "--i": i } as React.CSSProperties}>
              {item.label}
            </a>
          ))}
        </nav>
        <p className="nav-foot mono">
          {contact.social.map((item) => (
            <a key={item.href} href={item.href} target="_blank" rel="noopener noreferrer">{item.label}</a>
          ))}
          <a href={contact.cv} target="_blank" rel="noopener">CV</a>
        </p>
      </div>
    </header>
  )
}
