"use client"

import { useState } from "react"

export default function CopyPrompt() {
  const [status, setStatus] = useState("Copy prompt")
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(`Read ${location.origin}/llms.txt and tell me what Moses Handoyo has built and worked on.`)
      setStatus("Copied")
    } catch {
      setStatus("Could not copy")
    }
    setTimeout(() => setStatus("Copy prompt"), 2000)
  }
  return (
    <button onClick={copy} aria-live="polite">
      {status}
    </button>
  )
}
