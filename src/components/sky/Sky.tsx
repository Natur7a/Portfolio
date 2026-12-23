"use client"

import { useEffect, useRef } from "react"
import Lenis from "lenis"
import { drawHeadline } from "./headline"
import { brushSound, setSoundScene } from "../sound"
import type { SkyScene, View } from "./scene"

const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x))
/** 0 before a, 1 after b, eased in between */
const between = (a: number, b: number, x: number) => {
  const t = clamp((x - a) / (b - a))
  return t * t * (3 - 2 * t)
}
const mix = (a: number, b: number, t: number) => a + (b - a) * t
const mix3 = (a: [number, number, number], b: [number, number, number], t: number) =>
  a.map((v, i) => mix(v, b[i], t)) as [number, number, number]
const mixView = (a: View, b: View, t: number): View => ({
  eye: mix3(a.eye, b.eye, t),
  look: mix3(a.look, b.look, t),
  roll: mix(a.roll, b.roll, t),
  depth: mix(a.depth, b.depth, t),
  trail: mix(a.trail, b.trail, t),
  opacity: mix(a.opacity, b.opacity, t),
  rim: mix(a.rim, b.rim, t),
})

const views = {
  river: { eye: [0, 1.1, 6.4], look: [0.6, -0.4, 0], roll: -0.1, depth: 0.2, trail: 2, opacity: 0.5, rim: 0 },
  end: { eye: [0, 5.6, 4.2], look: [0, -1, 0], roll: -0.2, depth: 3, trail: 2.2, opacity: 0.9, rim: 1 },
} satisfies Record<string, View>

/** One place to stand per dark section. Scrolling from one to the next flies the camera through the water. */
const stands: View[] = [
  { eye: [-3.6, 8.4, 3.4], look: [-3.4, 0, 0.9], roll: 0.1, depth: 0.3, trail: 2.4, opacity: 0.42, rim: 0 },
  { eye: [1.6, 1.5, 7.2], look: [-1.8, 1.6, 0], roll: -0.42, depth: 0.5, trail: 1.5, opacity: 0.4, rim: 0 },
  { eye: [3.4, 7.2, 3.8], look: [3.2, 0, 0.4], roll: 0.55, depth: 1.2, trail: 2.8, opacity: 0.42, rim: 0 },
  { eye: [0, -1.9, 7], look: [0, 1.5, 0], roll: 0.2, depth: -0.7, trail: 1.7, opacity: 0.34, rim: 0 },
  { eye: [0, 7.4, 4.6], look: [0, 0, 0.4], roll: -0.35, depth: 1.4, trail: 2.4, opacity: 0.4, rim: 0.15 },
]

/**
 * The fixed canvas behind the home page, and the one place that decides what it shows.
 * Scroll position drives everything, so scrolling back plays every transition in reverse.
 */
export default function Sky() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const root = document.documentElement
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches
    const find = (name: string) => document.querySelector<HTMLElement>(`[data-zone="${name}"]`)
    const intro = find("intro")
    const stage = intro?.querySelector<HTMLElement>("[data-stage]")
    const headline = intro?.querySelector<HTMLElement>("h1")
    const demo = intro?.querySelector<HTMLElement>("[data-demo]")
    const deep = find("deep")
    const river = find("river")
    if (!intro || !stage || !headline || !demo || !deep || !river) return
    const rooms = [...deep.querySelectorAll<HTMLElement>(":scope > section")]
    setSoundScene("field")

    let scene: SkyScene | null = null
    let frame = 0
    let cancelled = false
    let contextLost = false
    let width = 0
    let height = 0
    let dpr = 1
    let quality = 1
    let needsDraw = true
    let galleryReady = false
    let slow = 0
    let lastFrame = 0
    let drawnAs = ""
    let styledProgress = -1
    let wetUntil = 0
    let lastScroll = scrollY
    let speed = 0
    const born = performance.now()
    // Timestamps are in milliseconds. Start with all rings already expired.
    const ripples = Array.from({ length: 8 }, () => ({ x: 0, y: 0, at: -3001, big: false }))
    let nextRipple = 0

    const lenis = still ? null : new Lenis({ lerp: 0.09, anchors: { offset: -66 }, wheelMultiplier: 0.95 })
    if (root.dataset.gate === "open") lenis?.stop()

    const drop = (x: number, y: number, big = false) => {
      ripples[nextRipple++ % ripples.length] = { x, y, at: performance.now(), big }
    }
    let lastDrop = { x: 0, y: 0 }
    const onPointer = (event: PointerEvent) => {
      if (Math.hypot(event.clientX - lastDrop.x, event.clientY - lastDrop.y) < 90) return
      lastDrop = { x: event.clientX, y: event.clientY }
      if (!still && event.pointerType === "mouse") brushSound()
      drop(event.clientX, event.clientY)
      wetUntil = performance.now() + 2600
    }
    const onEnter = (event: Event) => {
      lenis?.start()
      const { x, y } = (event as CustomEvent<{ x: number; y: number }>).detail
      drop(x, y, true)
      wetUntil = performance.now() + 3200
    }

    const measure = () => {
      needsDraw = true
      width = root.clientWidth
      height = stage.offsetHeight
      // The water is soft, so it never needs more than this. Slower machines get less, see below.
      dpr = Math.min(devicePixelRatio, 1.4) * quality
      scene?.resize(width, height, dpr)
      drawnAs = ""
      styledProgress = -1
    }

    const tone = (value: "dark" | "light") => {
      if (root.dataset.tone !== value) root.dataset.tone = value
    }

    // A rotation or a memory-constrained browser can temporarily lose WebGL.
    // Reveal the normal text and CSS backgrounds until Three can paint again.
    const onLost = () => {
      contextLost = true
      galleryReady = false
      scene?.releaseResources()
      root.classList.remove("gl")
      canvas.style.visibility = "hidden"
      headline.style.opacity = ""
      stage.style.removeProperty("--intro-rest")
      stage.dataset.reel = "false"
    }
    const onRestored = () => {
      contextLost = false
      if (!scene) return
      measure()
      root.classList.add("gl")
    }

    const tick = (now: number) => {
      frame = requestAnimationFrame(tick)
      lenis?.raf(now)
      if (!scene || contextLost || document.hidden) return
      // Keep the scroll controller alive, but leave the canvas alone behind
      // the entrance and while reading a stationary, unanimated section.
      const y = scrollY
      const resting = y === lastScroll && speed < 0.5 && (still || canvas.style.visibility === "hidden")
      if (!needsDraw && (root.dataset.gate === "open" || resting)) return
      needsDraw = false
      const water = scene.water
      // When frames keep arriving late, render fewer pixels. Text on the page stays sharp either way.
      const wait = now - lastFrame
      lastFrame = now
      if (canvas.style.visibility === "visible" && wait < 250) slow = clamp(slow + (wait > 21 ? 1 : -0.6), 0, 40)
      if (slow === 40 && quality > 0.5) {
        quality *= 0.82
        slow = 0
        measure()
      }
      speed = mix(speed, Math.min(Math.abs(y - lastScroll), 160), 0.08)
      lastScroll = y
      const time = still ? 30 : (now - born) / 1000 + 30
      const span = Math.hypot(width, height) * 1.15

      const stageTop = stage.getBoundingClientRect().top
      const deepBox = deep.getBoundingClientRect()
      const riverBox = river.getBoundingClientRect()
      // Normalize by the actual sticky travel. The animation ends precisely
      // when the stage unpins, including after a phone rotates.
      const introBox = intro.getBoundingClientRect()
      const progress = still ? 0 : clamp(-introBox.top / Math.max(1, introBox.height - height))
      // The settled gallery ends above the bottom of its sticky container.
      // A direct jump to Projects should not draw a full-screen galaxy for
      // the remaining strip of white space.
      const settle = between(0.76, 1, progress)
      const bottom = (width < 760 ? height * 0.3 : height * 0.14) * settle
      const inIntro = stageTop + height > Math.max(0, bottom - 20)
      if (inIntro && !still && !galleryReady) {
        scene.warm()
        galleryReady = true
      }

      water.uTime.value = time % 1000
      water.uDrain.value = 0
      water.uHasText.value = 0
      water.uWell.value = 0
      water.uLevel.value = -1e4
      water.uFrameOn.value = 0
      water.uFloor.value = 1e4
      water.uSurge.value = 0
      water.uGlow.value = 0
      water.uChop.value = still ? 0.15 : 1 + speed / 45
      water.uWet.value = ripples.some((r) => now - r.at < 3000) ? 1 : 0
      ripples.forEach((r, i) => water.uRipples.value[i].set(r.x, r.y, ((now - r.at) / 1000) * (r.big ? -1 : 1)))

      let show: "field" | "blend" | "galaxy" | "orbit" | null = null
      const reveal = between(0.43, 0.53, progress)
      const reel = String(reveal > 0 && inIntro)
      if (stage.dataset.reel !== reel) stage.dataset.reel = reel

      if (inIntro) {
        const blend = between(0.29, 0.45, progress)
        const expand = between(0.5, 0.68, progress)
        // The photo drifts in as one more screen on the spiral. The page only
        // takes it over once it lies flat on the exact spot of the DOM copy.
        const photo = between(0.6, 0.625, progress)
        show = blend === 0 ? "field" : blend === 1 ? "galaxy" : "blend"
        const drain = between(0.005, 0.35, progress)
        // While anything moves the water, the headline is part of it. At rest it is plain text again.
        const wet = !still && (drain > 0 || now < wetUntil) && root.dataset.gate !== "open"
        if (wet && drain < 1) {
          const chips = [...headline.querySelectorAll("[data-shown=true]")].map((chip) => chip.getAttribute("src") ?? chip.innerHTML.length).join()
          if (drawnAs !== chips) {
            const drawn = drawHeadline(headline, width, height, dpr)
            if (drawn) scene.setText(drawn)
            drawnAs = chips
          }
        }
        water.uHasText.value = wet && drain < 1 ? 1 : 0
        water.uDrain.value = drain * (1 - blend)
        headline.style.opacity = wet ? "0" : ""
        if (blend < 1) {
          // Lift over the farmer and fly across the rice into the sun, which opens into the galaxy
          scene.field(clamp((progress - 0.005) / 0.42), time, 1 - blend)
        }
        if (blend > 0) {
          scene.galaxy(clamp((progress - 0.29) / 0.71), time, blend)
          const box = demo.getBoundingClientRect()
          // Same scale and tilt as .kome-demo in globals.css
          scene.photo(
            0.1 + 0.55 * clamp((progress - 0.29) / 0.27),
            between(0.42, 0.605, progress),
            time,
            photo < 1 ? Math.min(1, blend * 1.4) : 0,
            {
              x: box.left + box.width / 2,
              y: box.top + box.height / 2,
              height: demo.offsetHeight * (0.32 + 0.68 * expand),
              tilt: (7 * (1 - expand) * Math.PI) / 180,
            },
          )
          const hole = water.uHole.value
          hole.set(mix(hole.x, width / 2, blend), mix(hole.y, height / 2, blend))
        }
        water.uGlowTint.value.set(1, 0.8, 0.52)
        water.uGlow.value = 0.52 * Math.sin(Math.PI * blend)
        water.uSkyTop.value.set(0.015 * blend, 0.018 * blend, 0.022 * blend)
        water.uSkyBottom.value.set(mix(0.235, 0.13, blend), mix(0.29, 0.17, blend), mix(0.355, 0.205, blend))
        if (still) {
          water.uFrameOn.value = 1
          water.uFrame.value.set(-20, stageTop - 20, width + 40, height + 20)
        } else if (settle > 0) {
          const side = (width < 760 ? 12 : 28) * settle
          const top = (width < 760 ? 60 : 76) * settle
          water.uFrameOn.value = 1
          water.uFrame.value.set(side, stageTop + top, width - side * 2, height - top - bottom)
          water.uFrameWobble.value = 60 * Math.sin(Math.PI * Math.min(settle * 1.02, 1)) + speed * 0.16
        }
        if (progress !== styledProgress) {
          styledProgress = progress
          stage.style.setProperty("--intro-rest", String(1 - between(0, 0.085, progress)))
          stage.style.setProperty("--reel", String(reveal))
          stage.style.setProperty("--photo", String(photo))
          stage.style.setProperty("--expand", String(expand))
          stage.style.setProperty("--widgets", String(between(0.63, 0.74, progress)))
          stage.style.setProperty("--launcher", String(between(0.68, 0.8, progress)))
          stage.style.setProperty("--reel-lift", `${bottom}px`)
        }
        tone(settle > 0.6 || stageTop < -height * 0.9 ? "light" : "dark")
      } else if (riverBox.top < height * 1.15 && riverBox.bottom > -height * 0.15) {
        // A river runs between the projects and the work
        show = "orbit"
        const passed = clamp((height - riverBox.top) / (height + riverBox.height))
        const side = mix(-2.4, 2.4, passed)
        scene.aim({ ...views.river, eye: [side, 1.1, 6.4], look: [side * 0.3, -0.4, 0], roll: mix(-0.16, 0.12, passed) }, time + passed * 14)
        water.uLevel.value = riverBox.top
        water.uFloor.value = riverBox.bottom
        water.uSurge.value = speed / 130
        water.uSkyTop.value.set(0.01, 0.014, 0.02)
        water.uSkyBottom.value.set(0.11, 0.15, 0.19)
        tone(riverBox.top < 40 && riverBox.bottom > 60 ? "dark" : "light")
      } else if (deepBox.top < height * 1.15 && deepBox.bottom > height * 0.22) {
        // Dark water rises over the page. At the end the drain opens again and the light comes back
        show = "orbit"
        const left = (deepBox.bottom - height) / height
        const travel = clamp((height - deepBox.top) / Math.max(1, deepBox.height - height * 2.4))
        let here = stands[0]
        let surge = 0
        rooms.forEach((room, i) => {
          if (i === 0) return
          const t = between(height * 1.05, height * 0.3, room.getBoundingClientRect().top)
          here = mixView(here, stands[i], t)
          surge += Math.sin(Math.PI * t)
        })
        const falling = still ? 0 : between(2.05, 0.55, left)
        water.uSurge.value = still ? 0 : Math.min(surge, 1) * (1 - falling)
        scene.aim(mixView({ ...here, trail: here.trail + surge * 1.6 }, views.end, falling), time + travel * 26 + falling * 6)
        water.uLevel.value = deepBox.top
        water.uGlowTint.value.set(0.93, 0.96, 1)
        water.uGlow.value = between(1.7, 0.6, left)
        water.uWell.value = still ? 0 : Math.pow(between(1.25, 0.2, left), 2.2) * span
        water.uSkyTop.value.set(0, 0, 0.004)
        water.uSkyBottom.value.set(0.052, 0.072, 0.095)
        if (left <= 0.2 && !still) show = null
        tone(deepBox.top < 40 && water.uWell.value < height * 0.42 ? "dark" : "light")
      } else tone("light")

      const inField = (inIntro && progress < 0.14) || show === "galaxy" || deepBox.bottom < height * 0.85
      setSoundScene(inField ? "field" : show ? "water" : "quiet", still ? 0 : speed)
      canvas.style.visibility = show ? "visible" : "hidden"
      if (show) scene.render(show, root.dataset.gate === "open")
    }

    import("./scene").then(async (module) => {
      if (cancelled) return
      try {
        scene = new module.SkyScene(canvas, innerWidth < 760)
      } catch {
        root.classList.add("no-webgl")
        return // No WebGL: the sections keep their own dark backgrounds
      }
      canvas.addEventListener("webglcontextlost", onLost)
      canvas.addEventListener("webglcontextrestored", onRestored)
      await document.fonts.ready
      if (cancelled) return
      if (!contextLost) root.classList.add("gl")
      measure()
    })

    const observer = new ResizeObserver(measure)
    observer.observe(stage)
    addEventListener("pointermove", onPointer, { passive: true })
    addEventListener("gate:enter", onEnter)
    frame = requestAnimationFrame(tick)

    return () => {
      cancelled = true
      setSoundScene("quiet")
      cancelAnimationFrame(frame)
      observer.disconnect()
      canvas.removeEventListener("webglcontextlost", onLost)
      canvas.removeEventListener("webglcontextrestored", onRestored)
      removeEventListener("pointermove", onPointer)
      removeEventListener("gate:enter", onEnter)
      lenis?.destroy()
      scene?.dispose()
      root.classList.remove("gl", "no-webgl")
    }
  }, [])

  return <canvas ref={canvasRef} className="sky" aria-hidden="true" />
}
