import { createField, type SoundScene } from "./field"

let audio: ReturnType<typeof build> | null = null
let on = false
let scene: SoundScene = "quiet"
let speed = 0
let lastBrush = -1
let suspend: number | undefined
const listeners = new Set<() => void>()

function build() {
  const context = new AudioContext()
  try {
    const master = context.createGain()
    master.gain.value = 0
    master.connect(context.destination)
    const field = createField(context, master)
    return { context, master, field }
  } catch (error) {
    void context.close()
    throw error
  }
}

export function setSound(next: boolean) {
  if (next === on) return
  try {
    // Only a user gesture can create the graph. Silent entry costs nothing.
    if (next) audio ??= build()
    if (!audio) return
    const { context, master, field } = audio
    window.clearTimeout(suspend)
    if (next) {
      void context.resume().catch(() => setSound(false))
      field.mix(scene, speed)
    } else {
      // Let the fade finish before releasing the audio device.
      suspend = window.setTimeout(() => {
        if (!on) void context.suspend()
      }, 750)
    }
    master.gain.cancelScheduledValues(context.currentTime)
    master.gain.setTargetAtTime(next ? 1 : 0, context.currentTime, next ? 0.65 : 0.08)
    on = next
  } catch {
    // A browser with audio disabled must still be able to enter the site.
    on = false
  }
  listeners.forEach((listener) => listener())
}

export const soundIsOn = () => on

export function onSoundChange(listener: () => void) {
  listeners.add(listener)
  return () => void listeners.delete(listener)
}

export function setSoundScene(next: SoundScene, movement = 0) {
  // Bucket the scroll speed so a resting scene doesn't schedule audio every frame.
  const wind = Math.round(Math.min(1, movement / 22) * 12) / 12
  if (scene === next && speed === wind) return
  scene = next
  speed = wind
  if (on) audio?.field.mix(scene, speed)
}

export function soundWave() {
  if (on) audio?.field.wave()
}

export function brushStalks() {
  if (!on || !audio || scene !== "field" || audio.context.currentTime - lastBrush < 0.6) return
  lastBrush = audio.context.currentTime
  audio.field.rustle()
}
