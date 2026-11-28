import type { FlowerCategory } from "@/lib/flowers"
import {
  beds,
  bedToWorld,
  bench,
  type BedLayout,
  type Vec3,
} from "./layout"

/** Page sections that sit on top of the garden, top to bottom. */
export const sectionIds = ["home", "garden", "numbers"] as const
export type SectionId = (typeof sectionIds)[number]

export type BedFilter = FlowerCategory | "all"

export type Shot = {
  id: string
  /** Number on the camera button; 10 shows as 0. */
  cam: number
  /** Short name on the camera button. */
  label: string
  /** What the camera is pointed at. */
  shotName: string
  /** The page section this camera films. */
  section: SectionId
  /** Garden shots also pick a bed filter. */
  bed?: BedFilter
  position: Vec3
  target: Vec3
  /** How far to pull back on portrait screens. Defaults to fit-by-aspect. */
  mobilePull?: number
}

/** On a bed, from across the ring path, a little off to one side. */
function bedShot(bed: BedLayout, cam: number): Shot {
  const tall = bed.category === "summer"
  const glass = bed.category === "exotic"
  return {
    id: `bed-${bed.key}`,
    cam,
    label: bed.label,
    shotName: bed.shotName,
    section: "garden",
    bed: bed.category,
    position: bedToWorld(
      bed,
      glass ? [1.5, 2.2, 5.3] : [1.35, tall ? 2.45 : 2.2, 4.25]
    ),
    target: bedToWorld(bed, [0, glass ? 1 : tall ? 0.8 : 0.45, glass ? 0 : -0.2]),
  }
}

export const shots: Shot[] = [
  {
    id: "home",
    cam: 1,
    label: "Gate",
    shotName: "Garden gate",
    section: "home",
    position: [1.3, 1.95, 15.4],
    target: [0, 1.45, 3.2],
  },
  {
    id: "garden",
    cam: 2,
    label: "All beds",
    shotName: "Crane over the beds",
    section: "garden",
    bed: "all",
    position: [2.8, 13.5, 10.6],
    target: [0, 0, -0.9],
    mobilePull: 1.25,
  },
  ...beds.map((bed, i) => bedShot(bed, i + 3)),
  {
    id: "numbers",
    cam: 10,
    label: "Bouquet",
    shotName: "Bench and bouquet",
    section: "numbers",
    position: [
      bench.table[0] + 1.5,
      bench.tableHeight + 0.85,
      bench.table[2] + 2.05,
    ],
    target: [bench.table[0] - 0.2, bench.tableHeight + 0.28, bench.table[2]],
    mobilePull: 1.3,
  },
]

export function getShot(id: string) {
  return shots.find((shot) => shot.id === id) ?? shots[0]
}

/** The camera that films a section, given the garden's bed filter. */
export function shotFor(section: SectionId, bed: BedFilter) {
  if (section !== "garden") return getShot(section)
  if (bed === "all") return getShot("garden")
  return shots.find((shot) => shot.bed === bed) ?? getShot("garden")
}
