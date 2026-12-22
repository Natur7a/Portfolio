"use client"

import { useEffect, useRef } from "react"
import Mark from "./Mark"

/** The mark cut from a solid block, turning inside a ring of text */
export default function Emblem({ words, className = "" }: { words: [string, string]; className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const id = words.join("-").replace(/\W+/g, "-").toLowerCase()

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas || matchMedia("(prefers-reduced-motion: reduce)").matches) return
    let stop = () => {}
    let resume = () => {}
    let visible = false
    let started = false
    let cancelled = false

    const start = async () => {
      started = true
      const THREE = await import("three")
      if (cancelled) return
      let renderer: import("three").WebGLRenderer
      try {
        renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true })
      } catch {
        return
      }
      const scene = new THREE.Scene()
      const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100)
      camera.position.set(0, 0, 74)

      // The strokes of the logo as solid shapes, centered on where they meet
      const strokes: [number, number][][] = [
        [[-2, 15], [2, 15], [2, -15], [-2, -15]],
        [[-15, 2], [15, 2], [15, -2], [-15, -2]],
        [[-11.8, 11], [-8.2, 13.2], [-3.4, 6.4], [-7, 4.2]],
        [[11.8, 11], [7, 4.2], [3.4, 6.4], [8.2, 13.2]],
      ].map((points) => points as [number, number][])
      for (const side of [-1, 1]) {
        const outer: [number, number][] = []
        const inner: [number, number][] = []
        for (let i = 0; i <= 14; i++) {
          const t = i / 14
          const at = (a: number, b: number, c: number) => (1 - t) ** 2 * a + 2 * t * (1 - t) * b + t * t * c
          const slope = (a: number, b: number, c: number) => 2 * (1 - t) * (b - a) + 2 * t * (c - b)
          const x = at(0.6, 5.6, 13), y = at(1, -8, -12.2)
          const dx = slope(0.6, 5.6, 13), dy = slope(1, -8, -12.2)
          const l = Math.hypot(dx, dy)
          outer.push([side * (x - (dy / l) * 2), y + (dx / l) * 2])
          inner.push([side * (x + (dy / l) * 2), y - (dx / l) * 2])
        }
        strokes.push([...outer, ...inner.reverse()])
      }
      const group = new THREE.Group()
      const material = new THREE.MeshStandardMaterial({ color: 0xf4f6f8, roughness: 0.85, side: THREE.DoubleSide })
      const geometries = strokes.map((points, i) => {
        const shape = new THREE.Shape(points.map(([x, y]) => new THREE.Vector2(x, y)))
        // A hair of difference in depth keeps crossing strokes from flickering
        return new THREE.ExtrudeGeometry(shape, { depth: 6 + i * 0.012, bevelEnabled: true, bevelSize: 0.25, bevelThickness: 0.25, bevelSegments: 2 }).translate(0, 0, -3 - i * 0.006)
      })
      geometries.forEach((geometry) => group.add(new THREE.Mesh(geometry, material)))
      const sun = new THREE.DirectionalLight(0xffffff, 2.6)
      sun.position.set(-14, 22, 34)
      scene.add(group, sun, new THREE.HemisphereLight(0xffffff, 0x4d6075, 1.25))

      const size = () => {
        renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
        renderer.setSize(canvas.clientWidth, canvas.clientHeight, false)
      }
      size()
      const resize = new ResizeObserver(size)
      resize.observe(canvas)

      let ready = false
      const lost = () => {
        ready = false
        canvas.parentElement?.classList.remove("solid")
        geometries.forEach((geometry) => geometry.dispose())
        material.dispose()
      }
      canvas.addEventListener("webglcontextlost", lost)
      let frame = 0
      let turn = 0
      let lastScroll = scrollY
      let push = 0
      const tick = (now: number) => {
        frame = 0
        if (!visible || renderer.getContext().isContextLost()) return
        push += ((scrollY - lastScroll) * 0.0009 - push) * 0.1
        lastScroll = scrollY
        turn += 0.004 + push
        group.rotation.set(-0.32 + Math.sin(now / 2400) * 0.1, 0.42 + Math.sin(now / 3100) * 0.3, turn)
        renderer.render(scene, camera)
        if (!ready) {
          ready = true
          canvas.parentElement?.classList.add("solid")
        }
        frame = requestAnimationFrame(tick)
      }
      resume = () => {
        lastScroll = scrollY
        if (visible && !frame) frame = requestAnimationFrame(tick)
      }
      canvas.addEventListener("webglcontextrestored", resume)
      resume()
      stop = () => {
        cancelAnimationFrame(frame)
        canvas.removeEventListener("webglcontextlost", lost)
        canvas.removeEventListener("webglcontextrestored", resume)
        lost()
        resize.disconnect()
        renderer.dispose()
      }
    }

    // A returning visitor never sees the gate. Avoid allocating a WebGL
    // context for it, and wait for Projects to approach before loading its mark.
    const seen = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      if (!visible) return
      if (started) resume()
      else void start()
    })
    seen.observe(canvas)
    return () => {
      cancelled = true
      seen.disconnect()
      stop()
    }
  }, [])

  return (
    <div className={`emblem ${className}`} aria-hidden="true">
      <svg viewBox="0 0 240 240" className="emblem-ring">
        <defs>
          <path id={id} d="M120 18a102 102 0 1 1 0 204a102 102 0 1 1 0-204" />
        </defs>
        <circle cx="120" cy="120" r="119" fill="none" stroke="currentColor" />
        <text fill="currentColor">
          <textPath href={`#${id}`} startOffset="24%">{words[0]}</textPath>
          <textPath href={`#${id}`} startOffset="74%">{words[1]}</textPath>
        </text>
      </svg>
      <canvas ref={canvasRef} />
      <Mark className="emblem-flat" />
    </div>
  )
}
