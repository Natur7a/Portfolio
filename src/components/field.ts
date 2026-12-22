export type SoundScene = "field" | "water" | "quiet"

/** Integrate random steps into brown noise. A small leak keeps the walk
 * bounded. Prime it with the tail so the loop wraps like any other sample. */
function brownNoise(context: BaseAudioContext) {
  const rate = 24000
  const buffer = context.createBuffer(1, 12 * rate, rate)
  const samples = buffer.getChannelData(0)
  for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1
  const decay = Math.exp(-2 * Math.PI * 22 / rate)
  let level = 0
  for (let i = -rate / 4; i < samples.length; i++) {
    level = level * decay + samples[i < 0 ? samples.length + i : i]
    if (i >= 0) samples[i] = level * 0.04
  }
  return buffer
}

export function createField(context: BaseAudioContext, output: AudioNode) {
  const buffer = brownNoise(context)
  const floor = context.createBiquadFilter()
  floor.type = "highpass"
  floor.frequency.value = 32
  floor.Q.value = -3
  const softness = context.createBiquadFilter()
  softness.type = "lowpass"
  softness.frequency.value = 3200
  softness.Q.value = -3
  floor.connect(softness)

  // Two offset voices drift slowly past each other in stereo.
  for (const side of [-1, 1]) {
    const source = context.createBufferSource()
    const position = context.createStereoPanner()
    position.pan.value = side * 0.48
    source.buffer = buffer
    source.loop = true
    source.playbackRate.value = 1 + side * 0.027
    source.connect(position).connect(floor)
    source.start(0, side < 0 ? 0 : buffer.duration / 2)
  }

  // All motion shapes the same noise, without adding a separate sound effect.
  const volume = () => {
    const node = context.createGain()
    node.gain.value = 0
    softness.connect(node).connect(output)
    return node.gain
  }
  const bed = volume()
  const sweep = volume()
  const brush = volume()
  const swell = (gain: AudioParam, peak: number, attack: number, release: number) => {
    const now = context.currentTime
    gain.cancelScheduledValues(now)
    gain.setTargetAtTime(peak, now, attack)
    gain.setTargetAtTime(0, now + attack * 3, release)
  }
  return {
    mix(scene: SoundScene, speed: number) {
      const now = context.currentTime
      const base = scene === "quiet" ? 0.042 : scene === "water" ? 0.16 : 0.14
      bed.setTargetAtTime(base * (1 + speed * 0.15), now, 0.38)
      softness.frequency.setTargetAtTime(scene === "water" ? 1800 : 3200, now, 0.5)
    },
    wave: () => swell(sweep, 0.032, 0.1, 0.22),
    brush: () => swell(brush, 0.006, 0.1, 0.24),
  }
}
