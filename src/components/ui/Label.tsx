"use client"

import { useEffect, useRef } from "react"

/** The rule and small label that open a section */
export default function Label({ number, children, aside }: { number: number; children: React.ReactNode; aside?: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const element = ref.current
    if (!element) return
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) element.dataset.seen = "true"
    })
    observer.observe(element)
    return () => observer.disconnect()
  }, [])
  return (
    <div ref={ref} className="label">
      <p className="mono">
        <span className="label-number">{number}</span> {children}
      </p>
      {aside}
    </div>
  )
}
