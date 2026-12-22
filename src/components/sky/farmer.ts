import { randomFrom } from "./light"

/** The drawing is 120 by 200, and one unit is a centimetre. He stands with his back to us. */
export const farmerSize = { width: 1.2, height: 2 }
const scale = 4

function draw() {
  const canvas = document.createElement("canvas")
  canvas.width = 120 * scale
  canvas.height = 200 * scale
  const ctx = canvas.getContext("2d", { willReadFrequently: true })
  if (!ctx) return null
  // Mirrored, so the hoe stands on the side away from the headline
  ctx.translate(canvas.width, 0)
  ctx.scale(-scale, scale)
  ctx.fillStyle = ctx.strokeStyle = "#fff"
  ctx.lineCap = ctx.lineJoin = "round"
  const fill = (d: string) => ctx.fill(new Path2D(d))
  const line = (width: number, d: string) => {
    ctx.lineWidth = width
    ctx.stroke(new Path2D(d))
  }
  // Conical hat, head and neck
  fill("M60 5C52 15 40 26 25 35C24 37 26 38 29 38C48 43 72 43 91 38C94 38 96 37 95 35C80 26 68 15 60 5Z")
  fill("M50 36C49 48 53 54 60 54C67 54 71 48 70 36Z")
  fill("M54 48H66V60H54Z")
  // Loose shirt, blown a little to one side at the hem
  fill("M54 55C47 58 41 59 38 63C36 72 39 88 38 100C37 109 35 115 34 121C48 125 68 125 84 120C81 110 81 102 81 92C82 78 84 70 82 63C79 59 73 58 66 55Z")
  // Rolled trousers and shins
  fill("M40 118C39 135 39 150 41 164L56 164C58 150 59 138 60 130C62 140 63 152 65 164L80 164C81 148 81 134 79 118Z")
  line(8, "M48 162L48 198")
  line(8, "M72 162L73 198")
  // One hand at the brim against the sun, the other on the hoe
  line(12, "M78 66L97 73")
  line(9, "M97 73L85 43")
  line(12, "M42 66L30 88")
  line(8.5, "M30 88L22 82")
  line(3, "M23 199L20 50")
  fill("M10 47C16 44 24 44 31 46L30 53C23 51 17 52 12 55Z")
  return { canvas, ctx }
}

/** The silhouette, and dots scattered over it that gather where the sun catches the edge */
export function farmer(count: number) {
  const drawn = draw()
  if (!drawn) return null
  const { canvas, ctx } = drawn
  const { width, height } = canvas
  const pixels = ctx.getImageData(0, 0, width, height).data
  const inside = (x: number, y: number) =>
    x >= 0 && y >= 0 && x < width && y < height && pixels[((y | 0) * width + (x | 0)) * 4 + 3] > 127
  const reach = 9 * scale
  const depth = (x: number, y: number) => {
    for (let r = 1; r < reach; r += 2)
      for (let i = 0; i < 12; i++) if (!inside(x + Math.cos(i * 0.5236) * r, y + Math.sin(i * 0.5236) * r)) return r / reach
    return 1
  }
  const random = randomFrom(21)
  const dots = new Float32Array(count * 4)
  let n = 0
  while (n < count) {
    const x = random() * width
    const y = random() * height
    if (!inside(x, y)) continue
    const deep = depth(x, y)
    if (random() > Math.exp(-deep * 7) + 0.13) continue
    // x and y in metres from his feet, how far inside the outline, seed
    dots.set([x / scale / 100 - 0.6, 2 - y / scale / 100, deep, random()], n++ * 4)
  }
  return { canvas, dots }
}
