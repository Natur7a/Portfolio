import * as THREE from "three"
import {
  galaxyVert, planeFrag, planeVert, pointFrag, speckVert, trailFrag, trailVert, waterFrag, waterVert,
} from "./shaders"

function randomFrom(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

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

/** Where the camera stands and how the water behaves, blended by the director in sky.tsx */
export type View = { eye: [number, number, number]; look: [number, number, number]; roll: number; depth: number; trail: number; opacity: number; rim: number }

export class SkyScene {
  readonly water: Record<string, THREE.IUniform>
  private renderer: THREE.WebGLRenderer
  private target: THREE.WebGLRenderTarget
  private orbitScene = new THREE.Scene()
  private galaxyScene = new THREE.Scene()
  private screen = new THREE.Scene()
  private camera = new THREE.PerspectiveCamera(42, 1, 0.1, 60)
  private galaxyCamera = new THREE.PerspectiveCamera(42, 1, 0.1, 60)
  private flat = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1)
  private orbitUniforms = {
    uTime: { value: 0 }, uDepth: { value: 0.3 }, uTrail: { value: 1 }, uRim: { value: 1 }, uOpacity: { value: 1 }, uDpr: { value: 1 },
  }
  private galaxyUniforms = { uTime: { value: 0 }, uGrow: { value: 1 }, uOpacity: { value: 1 }, uDpr: { value: 1 } }
  private meshes: THREE.Mesh<THREE.PlaneGeometry, THREE.ShaderMaterial>[] = []
  private disposables: { dispose(): void }[] = []
  private gone = false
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
      uLevel: { value: -1e4 }, uFrameWobble: { value: 0 }, uFrameOn: { value: 0 }, uChop: { value: 1 }, uFloor: { value: 1e4 }, uSurge: { value: 0 }, uWet: { value: 0 }, uGlow: { value: 0 }, uUnit: { value: 1 },
    }
    this.buildOrbits(small ? 2200 : 4600, small ? 12 : 16, small ? 5000 : 12000)
    this.galaxyCamera.position.z = 8
    this.buildGalaxy(small ? 10000 : 24000)

    const quad = new THREE.Mesh(
      new THREE.PlaneGeometry(2, 2),
      new THREE.ShaderMaterial({
        vertexShader: waterVert, fragmentShader: waterFrag, uniforms: this.water, transparent: true,
        blending: THREE.NoBlending, depthTest: false, depthWrite: false,
      }),
    )
    quad.frustumCulled = false
    this.screen.add(quad)
    this.disposables.push(quad.geometry, quad.material)
  }

  private additive(vertexShader: string, fragmentShader: string, uniforms: Record<string, THREE.IUniform>) {
    const material = new THREE.ShaderMaterial({
      vertexShader, fragmentShader, uniforms, transparent: true, depthTest: false, depthWrite: false,
      // Light adds up, and leaves the alpha alone so the sky gradient stays underneath
      blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor,
      blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor,
    })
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
    lines.setAttribute("position", new THREE.BufferAttribute(new Float32Array(count * 3), 3))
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
    points.setAttribute("position", new THREE.BufferAttribute(new Float32Array(specks * 3), 3))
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
    geometry.setAttribute("position", new THREE.BufferAttribute(new Float32Array(count * 3), 3))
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
    for (const plane of planes) {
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
      this.meshes.push(mesh)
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
    this.water.uRes.value.set(width, height)
    this.water.uUnit.value = Math.max(0.62, Math.min(1.4, width / 1440))
    this.orbitUniforms.uDpr.value = this.galaxyUniforms.uDpr.value = dpr
  }

  /** Only fetch the gallery when the intro is in view. Spread uploads over separate frames. */
  warm() {
    this.buildPlanes()
    const jobs = [
      () => this.renderer.compile(this.galaxyScene, this.galaxyCamera),
      ...this.meshes.map((mesh) => async () => {
        const map = mesh.material.uniforms.tMap.value as THREE.Texture
        const image = map.image as HTMLImageElement | undefined
        if (!image) return
        await image.decode().catch(() => {})
        if (!this.gone && !this.renderer.getContext().isContextLost()) this.renderer.initTexture(map)
      }),
    ]
    const next = async () => {
      if (this.gone || this.renderer.getContext().isContextLost()) return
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

  galaxy(progress: number, time: number, blend: number) {
    this.galaxyUniforms.uTime.value = time
    this.galaxyUniforms.uGrow.value = 0.62 + progress * 1.15
    this.galaxyUniforms.uOpacity.value = 0.95 * blend
    const narrow = this.width < this.height ? 0.62 : 1
    this.meshes.forEach((mesh, i) => {
      // Each screen rides a spiral from the core to just past the camera
      const life = (i / this.meshes.length + time * 0.035 + progress * 0.75) % 1
      const angle = i * 2.4 + life * 3.4
      const radius = 0.15 + Math.pow(life, 1.5) * 3.7
      mesh.position.set(Math.cos(angle) * radius * 1.35 * narrow, Math.sin(angle) * radius * 0.8, -7 + life * 12.4)
      const calm = 1 - life
      mesh.rotation.set(Math.sin(angle * 1.3) * calm * 1.1, Math.cos(angle) * (0.25 + calm * 1.5), Math.sin(angle) * calm * 1.2 + 0.08)
      const size = 1.25 * narrow
      mesh.scale.set(size * mesh.userData.aspect, size, size)
      const fade = Math.max(0, 1 - progress * 1.8)
      mesh.material.uniforms.uAlpha.value = blend * fade * Math.min(1, life * 7) * Math.min(1, (1 - life) * 9) * Math.min(1, progress * 5)
      mesh.material.uniforms.uBend.value = calm * 0.8
      mesh.renderOrder = life
    })
  }

  render(which: "orbit" | "blend" | "galaxy") {
    this.renderer.setRenderTarget(this.target)
    if (which !== "galaxy") this.renderer.render(this.orbitScene, this.camera)
    if (which !== "orbit") {
      // Both particle systems add light to the same frame during the handoff.
      this.renderer.autoClear = which !== "blend"
      this.renderer.render(this.galaxyScene, this.galaxyCamera)
      this.renderer.autoClear = true
    }
    this.renderer.setRenderTarget(null)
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
    this.disposables.forEach((item) => item.dispose())
    this.water.tText.value?.dispose()
    this.target.dispose()
  }

  dispose() {
    this.gone = true
    this.releaseResources()
    this.renderer.dispose()
  }
}
