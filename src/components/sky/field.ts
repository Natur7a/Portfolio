import * as THREE from "three"
import { farmer, farmerSize } from "./farmer"
import {
  bladeFrag, bladeVert, coronaVert, earVert, farmerDotVert, farmerFrag, farmerVert, glowFrag, glowVert, groundFrag, groundVert, moteVert,
  ridgeVert, sparkFrag, sunVert,
} from "./fieldShaders"
import { additive, randomFrom } from "./light"

// The camera, the farmer and the sun share one line, so the sun always sits behind him.
// How far the first view is turned away from that line decides where he stands on screen.
const start = { height: 1.25, z: 5 }
const sun = new THREE.Vector3(0, 8, -40)
const far = start.z - sun.z
const near = 3.2
const lens = Math.tan(THREE.MathUtils.degToRad(21))

const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)))
  return t * t * (3 - 2 * t)
}

/** A farmer in a rice field at the end of the day, all of it dots and strokes of light */
export class RiceField {
  readonly scene = new THREE.Scene()
  readonly camera = new THREE.PerspectiveCamera(42, 1, 0.1, 140)
  readonly disposables: { dispose(): void }[] = []
  private uniforms = {
    uTime: { value: 0 }, uOpacity: { value: 1 }, uDpr: { value: 1 }, uSun: { value: sun }, uFine: { value: 1 }, uLift: { value: 0 }, uSink: { value: 0 }, uLand: { value: 1 },
    uMask: { value: null as THREE.Texture | null },
  }

  constructor(small: boolean) {
    this.buildSun(small ? 1500 : 2600, small ? 900 : 2200)
    this.buildLand(small ? 500 : 1300)
    this.buildRice(small ? 8500 : 22000)
    this.buildFarmer(small ? 2600 : 5200)
  }

  private add(object: THREE.Mesh | THREE.Points | THREE.LineSegments, order: number) {
    object.frustumCulled = false
    object.renderOrder = order
    this.scene.add(object)
    this.disposables.push(object.geometry, object.material as THREE.Material)
  }

  private points(name: string, data: Float32Array, vertex: string, order: number) {
    const geometry = new THREE.BufferGeometry()
    geometry.setDrawRange(0, data.length / 4)
    geometry.setAttribute(name, new THREE.BufferAttribute(data, 4))
    this.add(new THREE.Points(geometry, additive(vertex, sparkFrag, this.uniforms)), order)
  }

  /** Dark shapes that hide the light behind them */
  private shade(vertexShader: string, fragmentShader: string) {
    return new THREE.ShaderMaterial({
      vertexShader, fragmentShader, uniforms: this.uniforms, transparent: true, depthTest: false, depthWrite: false, side: THREE.DoubleSide,
      blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
    })
  }

  private buildSun(dots: number, rays: number) {
    const random = randomFrom(3)
    this.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), additive(glowVert, glowFrag, this.uniforms)), 0)
    // Seeds in a sunflower: evenly spaced dots that also read as spiral arms up close
    const disk = new Float32Array(dots * 4)
    for (let i = 0; i < dots; i++) disk.set([Math.sqrt((i + 0.5) / dots), i * 2.3999632, random(), 0], i * 4)
    this.points("aSeed", disk, sunVert, 1)
    const corona = new Float32Array(rays * 4)
    for (let i = 0; i < rays; i++) corona.set([random(), (Math.floor(random() * 72) / 72) * Math.PI * 2, random(), random()], i * 4)
    this.points("aRay", corona, coronaVert, 1)
  }

  private buildLand(motes: number) {
    const random = randomFrom(12)
    // Mountains on the horizon, drawn as rows of dots under the ridge
    const ridge: number[] = []
    const peak = (x: number, at: number, width: number, height: number) => height * Math.pow(Math.max(0, 1 - Math.abs(x - at) / width), 1.6)
    for (let i = 0; i < 260; i++) {
      const x = -75 + (i / 259) * 105
      const height = 0.7 + peak(x, -37, 24, 9) + peak(x, -60, 20, 6.5) + peak(x, -17, 13, 2.6) + peak(x, 22, 20, 3.4) + 0.12 * Math.sin(i * 0.9) + 0.1 * random()
      for (let j = 0; j < 9; j++) ridge.push(x, height * (1 - Math.pow(j / 9, 1.4)), -58, j / 9)
    }
    this.points("aRidge", new Float32Array(ridge), ridgeVert, 2)
    const ground = new THREE.PlaneGeometry(260, 72, 1, 12).rotateX(-Math.PI / 2).translate(0, 0, -24)
    this.add(new THREE.Mesh(ground, this.shade(groundVert, groundFrag)), 3)
    const dust = new Float32Array(motes * 4)
    for (let i = 0; i < dust.length; i++) dust[i] = random()
    this.points("aMote", dust, moteVert, 7)
  }

  private buildRice(count: number) {
    const random = randomFrom(5)
    const steps = 5
    // The farmer stands between the two halves, so the nearer rice covers his legs
    const halves = [
      { order: 4, blades: [] as number[], ears: [] as number[] },
      { order: 6, blades: [] as number[], ears: [] as number[] },
    ]
    const clump = 420
    for (let i = 0; i < count; i++) {
      // A fan around the first view, wide enough for the widest screen
      const away = 1.1 * Math.pow(56, Math.pow(random(), 0.7))
      const side = -1.24 + random() * 2.02
      let z = start.z - Math.cos(side) * away
      // Planted in rows that run toward the sun
      let x = Math.round((Math.sin(side) * away) / 0.26) * 0.26 + (random() - 0.5) * 0.11
      // Thicker around his legs
      if (i < clump) {
        x = (random() + random() - 1) * 1.1
        z = 0.06 + random() * 0.8
      }
      const half = halves[z > 0 ? 1 : 0]
      const seed = random()
      for (let j = 0; j < steps; j++) for (let k = 0; k < 2; k++) half.blades.push(x, z, (j + k) / steps, seed)
      if (seed > 0.42) for (let j = 0; j < 5; j++) half.ears.push(x, z, 0.72 + j * 0.07, seed)
    }
    for (const { order, blades, ears } of halves) {
      const geometry = new THREE.BufferGeometry()
      geometry.setDrawRange(0, blades.length / 4)
      geometry.setAttribute("aBlade", new THREE.BufferAttribute(new Float32Array(blades), 4))
      this.add(new THREE.LineSegments(geometry, additive(bladeVert, bladeFrag, this.uniforms)), order)
      this.points("aBlade", new Float32Array(ears), earVert, order)
    }
  }

  private buildFarmer(count: number) {
    const figure = farmer(count)
    if (!figure) return
    const mask = new THREE.CanvasTexture(figure.canvas)
    mask.colorSpace = THREE.NoColorSpace
    this.uniforms.uMask.value = mask
    this.disposables.push(mask)
    const body = new THREE.PlaneGeometry(farmerSize.width, farmerSize.height, 1, 16).translate(0, farmerSize.height / 2, 0)
    this.add(new THREE.Mesh(body, this.shade(farmerVert, farmerFrag)), 5)
    this.points("aDot", figure.dots, farmerDotVert, 5)
  }

  resize(width: number, height: number, dpr: number) {
    this.camera.aspect = width / height
    this.camera.updateProjectionMatrix()
    // The view scales with the height, so dots shrink with it. Strokes stay a pixel wide and are dimmed instead.
    const scale = Math.min(1.6, Math.max(0.55, height / 900))
    this.uniforms.uDpr.value = dpr * scale
    this.uniforms.uFine.value = Math.min(1, scale)
  }

  /** From standing in the rice (0) to inside the sun (1). Returns where the sun is, from -1 to 1 on both axes. */
  aim(travel: number, time: number, opacity: number) {
    const { camera, uniforms } = this
    uniforms.uTime.value = time
    uniforms.uOpacity.value = opacity
    const tall = camera.aspect < 1
    // Turn to the sun first, then close in at a rate that looks steady all the way
    const turn = smooth(0, 0.42, travel)
    const distance = far * Math.pow(near / far, Math.pow(travel, 1.75))
    const flown = (far - distance) / (far - near)
    // The land falls away under the flight and leaves the sun alone in the sky
    uniforms.uLift.value = smooth(0.05, 0.35, travel)
    uniforms.uSink.value = 17 * smooth(0.26, 0.72, travel)
    uniforms.uLand.value = 1 - smooth(0.46, 0.72, travel)
    // Climb early, to clear his hat
    const y = start.height + (sun.y - start.height) * (1 - Math.pow(1 - flown, 2.6))
    camera.position.set(0, y, sun.z + distance)
    const side = Math.atan((tall ? 0.16 * camera.aspect : Math.min(0.768 * camera.aspect, 1.36)) * lens)
    const lift = Math.atan((tall ? 0.56 : 0.34) * lens)
    const pitch = lift + (Math.atan2(sun.y - y, distance) - lift) * turn
    camera.rotation.set(pitch, side * (1 - turn), -0.1 * Math.sin(Math.PI * turn), "YXZ")
    camera.updateMatrixWorld()
    return sun.clone().project(camera)
  }
}
