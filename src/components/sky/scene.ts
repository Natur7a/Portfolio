import * as THREE from "three"
import {
  calmFrag, galaxyVert, planeFrag, planeVert, pointFrag, speckVert, trailFrag, trailVert, waterFrag, waterVert,
} from "./shaders"
import { RiceField } from "./field"
import { additive, randomFrom } from "./light"

const planes = [
  { src: "/projects/kome-desktop.webp", aspect: 1.6 },
  { src: "/looks/anime.webp", aspect: 1.6 },
  { src: "/projects/kome-widget-studio.webp", aspect: 1.6 },
  { src: "/projects/flood-kampung-melayu.webp", aspect: 0.78 },
  { src: "/looks/neon.webp", aspect: 1.6 },
  { src: "/projects/kome-looks.webp", aspect: 1.78 },
  { src: "/projects/kome-keep.webp", aspect: 1.51 },
  { src: "/looks/amalfi.webp", aspect: 1.6 },
  { src: "/projects/kome-tiling.webp", aspect: 1.78 },
]

/** The photo that leaves the spiral, flattens in the middle and becomes the desktop */
const hero = { src: "/looks/kome-dusk.webp", aspect: 16 / 9 }

/** Where the page draws the same photo: center and height in px, tilt in radians */
export type Frame = { x: number; y: number; height: number; tilt: number }

/** Each screen rides a spiral from the core to just past the camera */
function ride(turn: number, life: number, narrow: number) {
  const angle = turn + life * 3.4
  const radius = 0.15 + Math.pow(life, 1.5) * 3.7
  const calm = 1 - life
  return {
    position: [Math.cos(angle) * radius * 1.35 * narrow, Math.sin(angle) * radius * 0.8, -7 + life * 12.4],
    rotation: [Math.sin(angle * 1.3) * calm * 1.1, Math.cos(angle) * (0.25 + calm * 1.5), Math.sin(angle) * calm * 1.2 + 0.08],
    size: 1.25 * narrow,
    bend: calm * 0.8,
  }
}

/** Where the camera stands and how the water behaves, blended by the director in Sky.tsx */
export type View = { eye: [number, number, number]; look: [number, number, number]; roll: number; depth: number; trail: number; opacity: number; rim: number }

export class SkyScene {
  readonly water: Record<string, THREE.IUniform>
  private renderer: THREE.WebGLRenderer
  private target: THREE.WebGLRenderTarget
  private rice: RiceField
  private orbitScene = new THREE.Scene()
  private galaxyScene = new THREE.Scene()
  private screen = new THREE.Scene()
  private quad: THREE.Mesh<THREE.PlaneGeometry, THREE.ShaderMaterial>
  private calm: THREE.ShaderMaterial
  private disturbed: THREE.ShaderMaterial
  private bounded: THREE.ShaderMaterial
  private camera = new THREE.PerspectiveCamera(42, 1, 0.1, 60)
  private galaxyCamera = new THREE.PerspectiveCamera(42, 1, 0.1, 60)
  private flat = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1)
  private orbitUniforms = {
    uTime: { value: 0 }, uDepth: { value: 0.3 }, uTrail: { value: 1 }, uRim: { value: 1 }, uOpacity: { value: 1 }, uDpr: { value: 1 },
    uTint: { value: new THREE.Vector3(0.92, 0.95, 1) },
  }
  private galaxyUniforms = { uTime: { value: 0 }, uGrow: { value: 1 }, uOpacity: { value: 1 }, uDpr: { value: 1 }, uTint: { value: new THREE.Vector3(0.92, 0.95, 1) } }
  private meshes: THREE.Mesh<THREE.PlaneGeometry, THREE.ShaderMaterial>[] = []
  private hero: THREE.Mesh<THREE.PlaneGeometry, THREE.ShaderMaterial> | null = null
  private disposables: { dispose(): void }[] = []
  private generation = 0
  private width = 1
  private height = 1

  constructor(canvas: HTMLCanvasElement, small: boolean) {
    this.renderer = new THREE.WebGLRenderer({ canvas, alpha: true, premultipliedAlpha: true, antialias: false, depth: false, powerPreference: "high-performance" })
    this.renderer.setClearColor(0x000000, 0)
    this.renderer.autoClear = true
    this.target = new THREE.WebGLRenderTarget(1, 1, {
      depthBuffer: false,
      // Water that is bent past the edge of the picture sees its reflection, not a smear
      wrapS: THREE.MirroredRepeatWrapping,
      wrapT: THREE.MirroredRepeatWrapping,
    })
    this.water = {
      tScene: { value: this.target.texture }, tText: { value: null }, uRes: { value: new THREE.Vector2(1, 1) },
      uHole: { value: new THREE.Vector2() }, uFrame: { value: new THREE.Vector4() },
      uRipples: { value: Array.from({ length: 8 }, () => new THREE.Vector3(0, 0, 99)) },
      uSkyTop: { value: new THREE.Vector3() }, uSkyBottom: { value: new THREE.Vector3() },
      uTime: { value: 0 }, uDrain: { value: 0 }, uHasText: { value: 0 }, uWell: { value: 0 },
      uLevel: { value: -1e4 }, uFrameWobble: { value: 0 }, uFrameOn: { value: 0 }, uChop: { value: 1 }, uFloor: { value: 1e4 }, uSurge: { value: 0 }, uWet: { value: 0 }, uGlow: { value: 0 }, uGlowTint: { value: new THREE.Vector3(0.93, 0.96, 1) }, uUnit: { value: 1 },
    }
    this.rice = new RiceField(small)
    this.disposables.push(...this.rice.disposables)
    this.buildOrbits(small ? 2200 : 4600, small ? 12 : 16, small ? 5000 : 12000)
    this.galaxyCamera.position.z = 8
    this.buildGalaxy(small ? 10000 : 24000)

    const pass = (fragmentShader: string, defines = {}) => new THREE.ShaderMaterial({
      vertexShader: waterVert, fragmentShader, defines, uniforms: this.water,
      blending: THREE.NoBlending, depthTest: false, depthWrite: false,
    })
    this.calm = pass(calmFrag)
    this.disturbed = pass(waterFrag)
    this.bounded = pass(waterFrag, { WATER_EDGE: 1 })
    this.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.calm)
    this.quad.frustumCulled = false
    this.screen.add(this.quad)
    this.disposables.push(this.quad.geometry, this.calm, this.disturbed, this.bounded)
  }

  private additive(vertexShader: string, fragmentShader: string, uniforms: Record<string, THREE.IUniform>) {
    const material = additive(vertexShader, fragmentShader, uniforms)
    this.disposables.push(material)
    return material
  }

  private buildOrbits(trails: number, steps: number, specks: number) {
    const random = randomFrom(8)
    const count = trails * steps * 2
    const data = new Float32Array(count * 4)
    const glint = new Float32Array(count)
    let v = 0
    for (let i = 0; i < trails; i++) {
      const r = 0.5 + Math.pow(random(), 1.75) * 11
      const a = random() * Math.PI * 2
      const seed = Math.pow(random(), 1.8)
      for (let j = 0; j < steps; j++) {
        const g = random() < 0.4 ? random() : 0.1 + random() * 0.3
        for (let k = 0; k < 2; k++) {
          data.set([r, a, (j + k) / steps, seed], v * 4)
          glint[v++] = g
        }
      }
    }
    const lines = new THREE.BufferGeometry()
    // The vertex shaders compute positions. An explicit draw count avoids
    // allocating and uploading a second, all-zero position buffer.
    lines.setDrawRange(0, count)
    lines.setAttribute("aTrail", new THREE.BufferAttribute(data, 4))
    lines.setAttribute("aGlint", new THREE.BufferAttribute(glint, 1))
    const trailMesh = new THREE.LineSegments(lines, this.additive(trailVert, trailFrag, this.orbitUniforms))

    const dots = new Float32Array(specks * 4)
    for (let i = 0; i < specks; i++) {
      // One in six floats well off the disk, as background stars
      const far = random() < 0.16
      dots.set([0.5 + Math.pow(random(), 1.3) * 11, random() * Math.PI * 2, far ? (random() - 0.5) * 9 : (random() - 0.5) * 0.18, Math.pow(random(), 2.2)], i * 4)
    }
    const points = new THREE.BufferGeometry()
    points.setDrawRange(0, specks)
    points.setAttribute("aSpeck", new THREE.BufferAttribute(dots, 4))
    const speckMesh = new THREE.Points(points, this.additive(speckVert, pointFrag, this.orbitUniforms))
    trailMesh.frustumCulled = speckMesh.frustumCulled = false
    this.orbitScene.add(trailMesh, speckMesh)
    this.disposables.push(lines, points)
  }

  private buildGalaxy(count: number) {
    const random = randomFrom(88)
    const data = new Float32Array(count * 4)
    for (let i = 0; i < count; i++) {
      const spread = (random() + random() + random() - 1.5) * 0.62
      data.set([0.12 + Math.pow(random(), 0.8) * 5, Math.floor(random() * 8), random() < 0.12 ? random() * 6 : spread, random()], i * 4)
    }
    const geometry = new THREE.BufferGeometry()
    geometry.setDrawRange(0, count)
    geometry.setAttribute("aStar", new THREE.BufferAttribute(data, 4))
    const mesh = new THREE.Points(geometry, this.additive(galaxyVert, pointFrag, this.galaxyUniforms))
    mesh.frustumCulled = false
    this.galaxyScene.add(mesh)
    this.disposables.push(geometry)
  }

  private buildPlanes() {
    const geometry = new THREE.PlaneGeometry(1, 1, 16, 1)
    this.disposables.push(geometry)
    const loader = new THREE.TextureLoader()
    for (const plane of [...planes, hero]) {
      const map = loader.load(plane.src)
      map.colorSpace = THREE.NoColorSpace
      map.generateMipmaps = true
      map.anisotropy = 4
      const material = new THREE.ShaderMaterial({
        vertexShader: planeVert, fragmentShader: planeFrag, side: THREE.DoubleSide, transparent: true, depthWrite: false,
        blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
        uniforms: { tMap: { value: map }, uAlpha: { value: 0 }, uAspect: { value: plane.aspect }, uBend: { value: 0 } },
      })
      const mesh = new THREE.Mesh(geometry, material)
      mesh.userData.aspect = plane.aspect
      if (plane === hero) this.hero = mesh
      else this.meshes.push(mesh)
      this.galaxyScene.add(mesh)
      this.disposables.push(map, material)
    }
  }

  resize(width: number, height: number, dpr: number) {
    this.width = width
    this.height = height
    this.renderer.setPixelRatio(dpr)
    this.renderer.setSize(width, height, false)
    this.target.setSize(Math.round(width * dpr), Math.round(height * dpr))
    for (const camera of [this.camera, this.galaxyCamera]) {
      camera.aspect = width / height
      camera.updateProjectionMatrix()
    }
    this.rice.resize(width, height, dpr)
    this.water.uRes.value.set(width, height)
    this.water.uUnit.value = Math.max(0.62, Math.min(1.4, width / 1440))
    this.orbitUniforms.uDpr.value = this.galaxyUniforms.uDpr.value = dpr
  }

  /** Prepare the next passes before scrolling reaches them. Reuse images
   * after a context reset, but never upload work from the old context. */
  warm() {
    if (!this.meshes.length) this.buildPlanes()
    const generation = this.generation
    const ready = () => this.generation === generation && !this.renderer.getContext().isContextLost()
    const jobs = [
      () => this.renderer.compile(new THREE.Mesh(this.quad.geometry, [this.disturbed, this.bounded]), this.flat, this.screen),
      () => {
        // Three keys programs by output color space. The gallery draws offscreen.
        this.renderer.setRenderTarget(this.target)
        this.renderer.compile(this.galaxyScene, this.galaxyCamera)
        this.renderer.setRenderTarget(null)
      },
      ...[this.hero!, ...this.meshes].map((mesh) => async () => {
        const map = mesh.material.uniforms.tMap.value as THREE.Texture
        const image = map.image as HTMLImageElement | undefined
        if (!image) return
        await image.decode().catch(() => {})
        if (ready()) this.renderer.initTexture(map)
      }),
    ]
    const next = async () => {
      if (!ready()) return
      await jobs.shift()?.()
      if (jobs.length) setTimeout(next, 60)
    }
    setTimeout(next, 400)
  }

  /** Points the camera and returns where the bottom of the funnel lands on screen, in px */
  aim(view: View, time: number) {
    const u = this.orbitUniforms
    u.uTime.value = time
    u.uDepth.value = view.depth
    u.uTrail.value = view.trail
    u.uOpacity.value = view.opacity
    u.uRim.value = view.rim
    this.camera.up.set(Math.sin(view.roll), Math.cos(view.roll), 0)
    this.camera.position.set(...view.eye)
    this.camera.lookAt(...view.look)
    this.camera.updateMatrixWorld()
    const p = new THREE.Vector3(0, -view.depth, 0).project(this.camera)
    this.water.uHole.value.set((p.x * 0.5 + 0.5) * this.width, (0.5 - p.y * 0.5) * this.height)
  }

  /** The rice field, from the farmer (0) to the sun (1). The headline drains toward the sun. */
  field(travel: number, time: number, opacity: number) {
    const p = this.rice.aim(travel, time, opacity)
    this.water.uHole.value.set((p.x * 0.5 + 0.5) * this.width, (0.5 - p.y * 0.5) * this.height)
  }

  galaxy(progress: number, time: number, blend: number) {
    this.galaxyUniforms.uTime.value = time
    this.galaxyUniforms.uGrow.value = 0.62 + progress * 1.15
    this.galaxyUniforms.uOpacity.value = 0.95 * blend
    // Stars leave the sun warm and cool down as they spread
    this.galaxyUniforms.uTint.value.set(1 - 0.08 * blend, 0.8 + 0.15 * blend, 0.55 + 0.45 * blend)
    const narrow = this.width < this.height ? 0.62 : 1
    const fade = blend * Math.max(0, 1 - progress * 1.8) * Math.min(1, progress * 5)
    this.meshes.forEach((mesh, i) => {
      // Zero alpha would still draw and sample each texture behind the desktop.
      mesh.visible = fade > 0
      if (!mesh.visible) return
      const life = (i / this.meshes.length + time * 0.035 + progress * 0.75) % 1
      const { position, rotation, size, bend } = ride(i * 2.4, life, narrow)
      mesh.position.set(position[0], position[1], position[2])
      mesh.rotation.set(rotation[0], rotation[1], rotation[2])
      mesh.scale.set(size * mesh.userData.aspect, size, size)
      mesh.material.uniforms.uAlpha.value = fade * Math.min(1, life * 7) * Math.min(1, (1 - life) * 9)
      mesh.material.uniforms.uBend.value = bend
      mesh.renderOrder = life
    })
  }

  /** The photo tumbles along the spiral with the others (life), then swims flat onto
   * its place in the page (settled), where the DOM takes over once alpha drops to 0. */
  photo(life: number, settled: number, time: number, alpha: number, frame: Frame) {
    const mesh = this.hero
    if (!mesh) return
    mesh.visible = alpha > 0
    if (!mesh.visible) return
    const { position, rotation, size, bend } = ride(1.9, life, this.width < this.height ? 0.62 : 1)
    // The world is this tall at z = 0, so a flat plane there covers exact pixels
    const world = 2 * this.galaxyCamera.position.z * Math.tan(THREE.MathUtils.degToRad(this.galaxyCamera.fov / 2))
    const unit = world / this.height
    const to = (a: number, b: number) => a + (b - a) * settled
    mesh.position.set(
      to(position[0], (frame.x - this.width / 2) * unit),
      to(position[1], (this.height / 2 - frame.y) * unit),
      to(position[2], 0),
    )
    // The scroll carries it, and the water keeps rocking it while the scroll rests
    mesh.rotation.set(
      to(rotation[0] + Math.sin(time * 0.9) * 0.22, 0),
      to(rotation[1] + Math.sin(time * 0.7 + 1) * 0.28, 0),
      to(rotation[2] + Math.sin(time * 0.6 + 2) * 0.12, frame.tilt),
    )
    const height = to(size, frame.height * unit)
    mesh.scale.set(height * hero.aspect, height, to(size, 1))
    // It is still curling as it reaches the middle, and goes flat last
    mesh.material.uniforms.uBend.value = (bend + 0.35 + Math.sin(time * 1.4) * 0.3) * (1 - settled * settled)
    mesh.material.uniforms.uAlpha.value = alpha * Math.min(1, life * 7)
    mesh.renderOrder = 2
  }

  render(which: "field" | "blend" | "galaxy" | "orbit", behindGate: boolean) {
    this.renderer.setRenderTarget(this.target)
    if (which === "orbit") this.renderer.render(this.orbitScene, this.camera)
    if (which === "field" || which === "blend") this.renderer.render(this.rice.scene, this.rice.camera)
    if (which === "blend" || which === "galaxy") {
      // Both particle systems add light to the same frame during the handoff.
      this.renderer.autoClear = which !== "blend"
      this.renderer.render(this.galaxyScene, this.galaxyCamera)
      this.renderer.autoClear = true
    }
    this.renderer.setRenderTarget(null)
    // Some drivers defer work until the first draw. Prime both effects on
    // the entrance's hidden frame, then paint the full canvas as usual.
    if (behindGate) {
      this.renderer.setViewport(0, 0, 1, 1)
      for (const pass of [this.disturbed, this.bounded]) {
        this.quad.material = pass
        this.renderer.render(this.screen, this.flat)
      }
      this.renderer.setViewport(0, 0, this.width, this.height)
    }
    // A uniform branch can still run every edge calculation on some GPUs.
    // Select one program for the whole frame, sharing the same scene texture.
    const u = this.water
    const edge = u.uFrameOn.value || u.uWell.value > 0 || u.uLevel.value > -400 || u.uFloor.value < 9e3
    const motion = u.uWet.value || u.uHasText.value || u.uDrain.value > 0 || u.uSurge.value > 1e-6 || u.uGlow.value > 1e-6
    this.quad.material = edge ? this.bounded : motion ? this.disturbed : this.calm
    this.renderer.render(this.screen, this.flat)
  }

  setText(canvas: HTMLCanvasElement) {
    this.water.tText.value?.dispose()
    const texture = new THREE.CanvasTexture(canvas)
    texture.colorSpace = THREE.NoColorSpace
    texture.generateMipmaps = false
    texture.minFilter = THREE.LinearFilter
    texture.premultiplyAlpha = true
    this.water.tText.value = texture
  }

  // Drop handles while they still belong to this context. Three can upload
  // the same geometry and images again on the first frame after restoration.
  releaseResources() {
    this.generation++
    this.disposables.forEach((item) => item.dispose())
    this.water.tText.value?.dispose()
    this.target.dispose()
  }

  dispose() {
    this.releaseResources()
    this.renderer.dispose()
  }
}
