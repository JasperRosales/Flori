import {
  BufferGeometry,
  ConeGeometry,
  CylinderGeometry,
  IcosahedronGeometry,
  LatheGeometry,
  Shape,
  ShapeGeometry,
  SphereGeometry,
  Vector2,
  Vector3,
} from "three"
import {
  mergeGeometries,
  mergeVertices,
} from "three/examples/jsm/utils/BufferGeometryUtils.js"

/**
 * Shared, unit-sized plant parts. Every bed builds its flowers as
 * instances of these, scaled and coloured per flower.
 * Heads face +y; their origin sits where the stem meets them.
 */

/** Cheap deterministic noise for organic shapes. */
function hashNoise(x: number, y: number, z: number) {
  const s = Math.sin(x * 12.9898 + y * 78.233 + z * 37.719) * 43758.5453
  return s - Math.floor(s)
}

/** Lumpy sphere: bushes, canopies, hedges. Same position, same bump. */
function blob(detail: number, amount: number, seed = 0) {
  const g = mergeVertices(new IcosahedronGeometry(1, detail))
  const p = g.attributes.position
  const v = new Vector3()
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i)
    const n =
      hashNoise(
        Math.round(v.x * 50) + seed,
        Math.round(v.y * 50),
        Math.round(v.z * 50)
      ) - 0.5
    v.multiplyScalar(1 + n * amount)
    p.setXYZ(i, v.x, v.y, v.z)
  }
  g.computeVertexNormals()
  return g
}

function petalRing(
  count: number,
  length: number,
  width: number,
  lift: number,
  offset = 0.22
) {
  const parts: BufferGeometry[] = []
  for (let i = 0; i < count; i++) {
    const p = new SphereGeometry(1, 8, 5)
    p.scale(length / 2, 0.05, width / 2)
    p.translate(offset + length / 2, 0, 0)
    p.rotateZ(lift)
    p.rotateY((i / count) * Math.PI * 2)
    parts.push(p)
  }
  return mergeGeometries(parts)
}

function lathe(points: [number, number][], segments = 12) {
  return new LatheGeometry(
    points.map(([x, y]) => new Vector2(x, y)),
    segments
  )
}

function leafShape() {
  const s = new Shape()
  s.moveTo(0, 0)
  s.quadraticCurveTo(0.45, 0.22, 1, 0)
  s.quadraticCurveTo(0.45, -0.22, 0, 0)
  const g = new ShapeGeometry(s, 6)
  g.rotateX(-Math.PI / 2)
  return g
}

function makeGeometry() {
  const stem = new CylinderGeometry(0.5, 0.7, 1, 5, 1, true)
  stem.translate(0, 0.5, 0)

  const trunk = new CylinderGeometry(0.65, 1, 1, 7)
  trunk.translate(0, 0.5, 0)

  const cone = new ConeGeometry(1, 1, 8)
  cone.translate(0, 0.5, 0)

  const pot = new CylinderGeometry(1, 0.72, 1, 12)
  pot.translate(0, 0.5, 0)

  /** Daisy-like head: petals plus a separate centre. */
  const disc = petalRing(12, 0.8, 0.28, 0.12)
  const discCenter = new SphereGeometry(0.26, 10, 6)
  discCenter.scale(1, 0.5, 1)

  /** Sunflower: long petals around a broad centre. */
  const sun = petalRing(18, 0.62, 0.22, 0.05, 0.42)
  const sunCenter = new CylinderGeometry(0.46, 0.46, 0.1, 18)

  /** Poinsettia, protea-ish: few, broad, flat petals. */
  const star = petalRing(6, 0.9, 0.5, 0.18, 0.05)

  /** Tulip cup, open at the top. */
  const cup = lathe(
    [
      [0.02, 0],
      [0.32, 0.12],
      [0.48, 0.45],
      [0.44, 0.8],
      [0.3, 1],
    ],
    7
  )

  /** Rose: nested cups around a bud. */
  const rose = mergeGeometries([
    lathe(
      [
        [0.02, 0],
        [0.45, 0.15],
        [0.62, 0.4],
        [0.55, 0.6],
      ],
      9
    ),
    lathe(
      [
        [0.02, 0.05],
        [0.3, 0.2],
        [0.42, 0.5],
        [0.34, 0.72],
      ],
      7
    ).rotateY(0.4),
    lathe(
      [
        [0.02, 0.1],
        [0.18, 0.3],
        [0.22, 0.62],
        [0.1, 0.8],
      ],
      6
    ).rotateY(1.1),
  ])

  /** Lavender, lupine, foxglove: a tapering column of florets. */
  const spikeParts: BufferGeometry[] = []
  for (let i = 0; i < 9; i++) {
    const r = 0.13 * (1 - i / 11)
    const s = new SphereGeometry(r, 6, 4)
    s.translate(Math.sin(i * 2.4) * 0.03, i * 0.11, Math.cos(i * 2.4) * 0.03)
    spikeParts.push(s)
  }
  const spike = mergeGeometries(spikeParts)

  /** Hydrangea, allium, clover: a bumpy ball. */
  const ball = blob(2, 0.35, 7)

  const bush = blob(2, 0.28, 3)
  const canopy = blob(1, 0.32, 11)

  const leaf = leafShape()

  /** Grass tuft: a fan of thin blades. */
  const blades: BufferGeometry[] = []
  for (let i = 0; i < 5; i++) {
    const b = new ConeGeometry(0.035, 1, 3, 1, true)
    b.translate(0, 0.5, 0)
    b.rotateZ((i - 2) * 0.22)
    b.rotateY(i * 1.3)
    blades.push(b)
  }
  const tuft = mergeGeometries(blades)

  const berry = new SphereGeometry(1, 7, 5)

  return {
    stem,
    trunk,
    cone,
    pot,
    disc,
    discCenter,
    sun,
    sunCenter,
    star,
    cup,
    rose,
    spike,
    ball,
    bush,
    canopy,
    leaf,
    tuft,
    berry,
  }
}

let cache: ReturnType<typeof makeGeometry> | null = null

/** Built once, on first use in the browser. */
export function geo() {
  cache ??= makeGeometry()
  return cache
}
