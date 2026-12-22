/** Underwater hum, made in the browser. Nothing is downloaded and nothing plays until the visitor asks. */
let context: AudioContext | null = null
let master: GainNode | null = null
let filter: BiquadFilterNode | null = null
let on = false
const listeners = new Set<() => void>()

function build() {
  context = new AudioContext()
  master = context.createGain()
  master.gain.value = 0
  filter = context.createBiquadFilter()
  filter.type = "lowpass"
  filter.frequency.value = 220
  filter.Q.value = 0.8
  filter.connect(master).connect(context.destination)

  for (const [frequency, level] of [[55, 0.5], [82.5, 0.28], [110.4, 0.2], [164.6, 0.09]]) {
    const voice = context.createOscillator()
    voice.type = "triangle"
    voice.frequency.value = frequency
    const gain = context.createGain()
    gain.gain.value = level
    const sway = context.createOscillator()
    sway.frequency.value = 0.05 + frequency / 2400
    const depth = context.createGain()
    depth.gain.value = level * 0.5
    sway.connect(depth).connect(gain.gain)
    voice.connect(gain).connect(filter)
    voice.start()
    sway.start()
  }

  // Brown noise reads as moving water once it is filtered
  const length = context.sampleRate * 4
  const buffer = context.createBuffer(1, length, context.sampleRate)
  const data = buffer.getChannelData(0)
  let last = 0
  for (let i = 0; i < length; i++) {
    last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02
    data[i] = last * 3.2 * Math.min(1, i / 4000, (length - i) / 4000)
  }
  const noise = context.createBufferSource()
  noise.buffer = buffer
  noise.loop = true
  noise.connect(filter)
  noise.start()
}

export function setSound(next: boolean) {
  if (next && !context) build()
  on = next
  if (context && master) {
    if (next) void context.resume()
    master.gain.cancelScheduledValues(context.currentTime)
    master.gain.setTargetAtTime(next ? 0.16 : 0, context.currentTime, next ? 0.8 : 0.2)
  }
  listeners.forEach((listener) => listener())
}

export const soundIsOn = () => on

export function onSoundChange(listener: () => void) {
  listeners.add(listener)
  return () => void listeners.delete(listener)
}

/** 0 to 1: how much of the water above is let through */
export function setSoundDepth(depth: number) {
  if (on && context && filter) filter.frequency.setTargetAtTime(150 + depth * 750, context.currentTime, 0.35)
}
