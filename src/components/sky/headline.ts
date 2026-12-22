/** Redraws the DOM headline into a canvas at the same place, so the water can carry it away */
export function drawHeadline(headline: HTMLElement, width: number, height: number, dpr: number) {
  const canvas = document.createElement("canvas")
  canvas.width = Math.round(width * dpr)
  canvas.height = Math.round(height * dpr)
  const ctx = canvas.getContext("2d")
  if (!ctx) return null
  ctx.scale(dpr, dpr)
  const style = getComputedStyle(headline)
  ctx.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`
  ctx.letterSpacing = style.letterSpacing
  ctx.fillStyle = "#fff"
  ctx.strokeStyle = "#fff"
  ctx.textBaseline = "alphabetic"
  const ascent = ctx.measureText("x").fontBoundingBoxAscent
  // The headline sits in a sticky stage, so its distance from that stage is where it rests on screen
  const origin = headline.closest("[data-stage]")?.getBoundingClientRect().top ?? 0

  const walker = document.createTreeWalker(headline, NodeFilter.SHOW_TEXT)
  while (walker.nextNode()) {
    const node = walker.currentNode
    if (!node.textContent?.trim()) continue
    const range = document.createRange()
    range.selectNodeContents(node)
    const box = range.getBoundingClientRect()
    // Leading spaces are collapsed on the page, so they must not be drawn either
    ctx.fillText(node.textContent.trim(), box.left, box.top - origin + ascent)
  }

  headline.querySelectorAll<HTMLElement>("[data-chip]").forEach((chip) => {
    const box = chip.getBoundingClientRect()
    const line = parseFloat(getComputedStyle(chip).borderTopWidth)
    const top = box.top - origin
    const radius = chip.dataset.chip === "round" ? box.width / 2 : parseFloat(getComputedStyle(chip).borderTopLeftRadius)
    ctx.save()
    ctx.beginPath()
    ctx.roundRect(box.left + line / 2, top + line / 2, box.width - line, box.height - line, radius)
    ctx.lineWidth = line
    ctx.stroke()
    ctx.clip()
    const shown = chip.querySelector<HTMLElement>("[data-shown=true]")
    if (shown instanceof HTMLImageElement && shown.complete && shown.naturalWidth) {
      const pad = line + box.width * 0.06
      const size = box.width - pad * 2
      const side = Math.min(shown.naturalWidth, shown.naturalHeight)
      ctx.beginPath()
      ctx.roundRect(box.left + pad, top + pad, size, size, radius * 0.8)
      ctx.clip()
      ctx.drawImage(shown, (shown.naturalWidth - side) / 2, (shown.naturalHeight - side) / 2, side, side, box.left + pad, top + pad, size, size)
    } else if (shown) {
      const path = shown.querySelector("path")
      const d = path?.getAttribute("d")
      if (path && d) {
        const icon = shown.getBoundingClientRect()
        ctx.translate(icon.left, icon.top - origin)
        ctx.scale(icon.width / 32, icon.height / 32)
        if (path.getAttribute("fill") === "none") {
          ctx.lineWidth = 4
          ctx.stroke(new Path2D(d))
        } else ctx.fill(new Path2D(d))
      }
    }
    ctx.restore()
  })
  return canvas
}
