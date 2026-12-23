"use client"

import { useState } from "react"

export default function CopyPrompt() {
  const [status, setStatus] = useState("Copy prompt")
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(`Read ${location.origin}/llms.txt and summarize what Moses Handoyo has built and worked on.`)
      setStatus("Copied")
    } catch {
      setStatus("Copy failed")
    }
    setTimeout(() => setStatus("Copy prompt"), 2000)
  }
  return (
    <button onClick={copy} aria-live="polite">
      {status}
    </button>
  )
}
