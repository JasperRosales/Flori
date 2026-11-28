import type { FlowerCategory } from "@/lib/flowers"

export type Vec3 = [number, number, number]

/**
 * Where everything sits in the 3D garden, in metres. The sundial is at
 * the origin, the gate is down +z, and every bed faces the sundial.
 * Angles are in degrees, measured from +z toward +x (seen from above).
 */
export const garden = {
  plazaRadius: 2,
  ringPath: { inner: 2.6, outer: 3.5 },
  hedgeRadius: 8.6,
  /** Half-width of the opening in the hedge for the gate, in degrees. */
  gateGap: 7.5,
  gateZ: 8.6,
}

export type BedLayout = {
  category: FlowerCategory
  /** Short key, used in shot ids and URLs. */
  key: string
  angle: number
  radius: number
  /** Footprint: width along the hedge, depth toward the sundial. */
  width: number
  depth: number
  /** Camera button label and what the camera calls the bed. */
  label: string
  shotName: string
}

export const beds: BedLayout[] = [
  {
    category: "romance",
    key: "romance",
    angle: -42,
    radius: 4.7,
    width: 2.8,
    depth: 1.7,
    label: "Romance",
    shotName: "Rose arbour",
  },
  {
    category: "spring",
    key: "spring",
    angle: 42,
    radius: 4.7,
    width: 2.8,
    depth: 1.7,
    label: "Spring",
    shotName: "Tulip rows",
  },
  {
    category: "summer",
    key: "summer",
    angle: -96,
    radius: 4.8,
    width: 2.9,
    depth: 1.8,
    label: "Summer",
    shotName: "Sunflower border",
  },
  {
    category: "wildflowers",
    key: "wildflowers",
    angle: 96,
    radius: 4.8,
    width: 3,
    depth: 1.9,
    label: "Wildflowers",
    shotName: "Meadow",
  },
  {
    category: "herbs & foliage",
    key: "herbs",
    angle: -140,
    radius: 4.75,
    width: 2.8,
    depth: 1.7,
    label: "Herbs",
    shotName: "Herb planters",
  },
  {
    category: "exotic",
    key: "exotic",
    angle: 180,
    radius: 6.5,
    width: 3.4,
    depth: 2.4,
    label: "Exotic",
    shotName: "Glasshouse",
  },
  {
    category: "autumn & winter",
    key: "autumn",
    angle: 140,
    radius: 4.75,
    width: 2.8,
    depth: 1.7,
    label: "Autumn",
    shotName: "Winter walk",
  },
]

const rad = (deg: number) => (deg * Math.PI) / 180

/** Bed centre on the ground. */
export function bedCenter(bed: BedLayout): Vec3 {
  const a = rad(bed.angle)
  return [Math.sin(a) * bed.radius, 0, Math.cos(a) * bed.radius]
}

/** Y rotation that turns a bed's local +z toward the sundial. */
export function bedRotation(bed: BedLayout) {
  return rad(bed.angle) + Math.PI
}

/**
 * Point in a bed's local frame (x along the bed, z toward the sundial)
 * converted to world space.
 */
export function bedToWorld(bed: BedLayout, local: Vec3): Vec3 {
  const [cx, , cz] = bedCenter(bed)
  const r = bedRotation(bed)
  const cos = Math.cos(r)
  const sin = Math.sin(r)
  const [x, y, z] = local
  return [cx + x * cos + z * sin, y, cz - x * sin + z * cos]
}

export function getBed(category: FlowerCategory) {
  return beds.find((bed) => bed.category === category)
}

export function getBedByKey(key: string) {
  return beds.find((bed) => bed.key === key)
}

/** The bench and the bouquet that films the language of numbers. */
export const bench = {
  position: [0, 0, -1.45] as Vec3,
  table: [0.98, 0, -1.2] as Vec3,
  tableHeight: 0.62,
}
