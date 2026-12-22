import React from "react"

// Turns "[12]" citations into jump links to the reference list and bare URLs into external links
export function RichText({ children }: { children: React.ReactNode }) {
  if (typeof children !== "string") return <>{children}</>

  return (
    <>
      {children.split(/(\[\d+\]|https?:\/\/[^\s]+)/g).map((part, index) => {
        const citation = part.match(/^\[(\d+)\]$/)
        if (citation) {
          return (
            <a
              key={index}
              href={`#ref-${citation[1]}`}
              className="text-[0.85em] font-bold underline-offset-2 hover:underline"
            >
              [{citation[1]}]
            </a>
          )
        }
        if (/^https?:\/\//.test(part)) {
          // Keep sentence punctuation out of the link
          const url = part.replace(/[.,;)]+$/, "")
          return (
            <React.Fragment key={index}>
              <a
                href={url}
                target="_blank"
                rel="noopener noreferrer"
                className="break-all underline decoration-current/40 underline-offset-2 hover:decoration-current"
              >
                {url}
              </a>
              {part.slice(url.length)}
            </React.Fragment>
          )
        }
        return <React.Fragment key={index}>{part}</React.Fragment>
      })}
    </>
  )
}

export default RichText
