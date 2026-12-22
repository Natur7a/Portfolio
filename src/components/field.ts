// Generate the textures once, on the first sound gesture. The filters, panning
// and slow changes in the wind then run on the audio thread.
const rate = 24000

function makeTextures(context: BaseAudioContext) {
  const wind = context.createBuffer(1, rate * 4, rate)
  const leaves = context.createBuffer(1, rate * 11, rate)
  const stream = context.createBuffer(1, rate * 7, rate)
  const air = wind.getChannelData(0)
  const grass = leaves.getChannelData(0)
  const water = stream.getChannelData(0)
  for (let i = 0; i < air.length; i++) air[i] = Math.random() * 2 - 1

  // Short, overlapping strokes in loose clusters, like stems brushing
  // together. Wrap the tails at the buffer edge so there is no loop seam.
  for (let at = 0; at < grass.length; at += rate * (0.12 + Math.random() * 0.55)) {
    const strength = 0.08 + Math.random() * 0.22
    for (let j = 0; j < 24; j++) {
      const start = Math.floor(at + Math.random() * rate * 0.6)
      const length = rate * (0.018 + Math.random() * 0.096)
      const volume = strength * Math.random()
      for (let i = 0; i < length; i++) {
        const envelope = Math.sin(Math.PI * i / length)
        grass[(start + i) % grass.length] += (Math.random() * 2 - 1) * volume * envelope * envelope
      }
    }
  }

  // Many tiny, damped resonances merge into a trickle. Each drop excites a
  // different frequency, with the higher ones dying away faster.
  for (let at = 0; at < water.length; at += 16 + Math.floor(Math.random() * 150)) {
    const omega = 2 * Math.PI * (620 + Math.random() ** 2 * 2650) / rate
    const decay = 0.986 - 0.022 * omega
    const coefficient = 2 * decay * Math.cos(omega)
    const length = Math.ceil(6 / (1 - decay))
    let previous = 0
    let sample = Math.random() * 0.043 * Math.sin(omega)
    for (let i = 0; i < length; i++) {
      water[(at + i) % water.length] += sample
      const next = coefficient * sample - decay * decay * previous
      previous = sample
      sample = next
    }
  }
  return { wind, leaves, stream }
}

export type SoundScene = "field" | "water" | "quiet"

export function createField(context: BaseAudioContext, output: AudioNode) {
  const { wind, leaves, stream } = makeTextures(context)
  const bus = (to: AudioNode) => {
    const node = context.createGain()
    node.gain.value = 0
    node.connect(to)
    return node
  }
  const filter = (type: BiquadFilterType, frequency: number, to: AudioNode) => {
    const node = context.createBiquadFilter()
    node.type = type
    node.frequency.value = frequency
    node.Q.value = -4
    node.connect(to)
    return node
  }
  const sway = (target: AudioParam, frequency: number, amount: number) => {
    const oscillator = context.createOscillator()
    const depth = context.createGain()
    oscillator.frequency.value = frequency
    depth.gain.value = amount
    oscillator.connect(depth).connect(target)
    oscillator.start()
  }

  // Offset the two sides and vary the playback rates. The same gust never
  // passes both ears at once, and the smaller textures drift past each other.
  const play = (buffer: AudioBuffer, to: AudioNode, pan: number, speed: number) => {
    const source = context.createBufferSource()
    const position = context.createStereoPanner()
    position.pan.value = pan
    source.buffer = buffer
    source.loop = true
    source.playbackRate.value = speed
    source.connect(position).connect(to)
    source.start(0, Math.random() * buffer.duration)
  }

  const air = bus(output)
  const stalks = bus(output)
  const brook = bus(output)
  const sweep = bus(output)
  const gust = bus(air)
  gust.gain.value = 0.78
  sway(gust.gain, 0.079, 0.21)
  sway(gust.gain, 0.153, 0.12)
  const breeze = filter("lowpass", 680, gust)
  sway(breeze.frequency, 0.071, 150)
  sway(breeze.frequency, 0.19, 64)
  const body = filter("highpass", 125, breeze)
  const rustle = filter("highpass", 1250, filter("lowpass", 5400, stalks))
  const current = filter("lowpass", 2450, brook)
  for (const side of [-1, 1]) {
    play(wind, body, side * 0.58, 0.92 + side * 0.065)
    play(leaves, rustle, side * 0.77, 0.87 + side * 0.11)
    play(stream, current, side * 0.46, 0.95 + side * 0.045)
  }
  // Reuse the existing air and stems for interaction, without creating a
  // new source on each pointer movement or page change.
  const wave = filter("lowpass", 1250, sweep)
  body.connect(wave)
  const brush = bus(output)
  rustle.connect(brush)
  const swell = (node: GainNode, peak: number, attack: number, release: number) => {
    const now = context.currentTime
    node.gain.cancelScheduledValues(now)
    node.gain.setTargetAtTime(peak, now, attack)
    node.gain.setTargetAtTime(0, now + attack * 3, release)
  }

  return {
    mix(scene: SoundScene, speed: number) {
      const now = context.currentTime
      const quiet = scene === "quiet"
      const wet = scene === "water"
      air.gain.setTargetAtTime((quiet ? 0.032 : wet ? 0.13 : 0.145) * (1 + 0.35 * speed), now, 0.38)
      breeze.frequency.setTargetAtTime((wet ? 520 : 680) + 180 * speed, now, 0.45)
      stalks.gain.setTargetAtTime((quiet ? 0.012 : wet ? 0.032 : 0.085) * (1 + 0.72 * speed), now, 0.28)
      brook.gain.setTargetAtTime(wet ? 0.5 : quiet ? 0.025 : 0.075, now, 0.5)
    },
    wave: () => swell(sweep, 0.12, 0.105, 0.19),
    rustle: () => swell(brush, 0.042, 0.055, 0.16),
  }
}
