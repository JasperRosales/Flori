"use client"

import { useMemo, useRef } from "react"
import { useFrame } from "@react-three/fiber"
import { MeshStandardMaterial, PointLight, Shape } from "three"

import { flowers as allFlowers } from "@/lib/flowers"
import {
  bedCenter,
  bedRotation,
  beds,
  type BedLayout,
  type Vec3,
} from "@/lib/garden/layout"
import { geo } from "./geometry"
import { Block, Hotspot, Instances, noRaycast, runtime } from "./kit"
import { materials, plant } from "./materials"
import { plantBed, rng, type Inst, type Planting } from "./plants"
import { signTexture } from "./textures"

/** Everything a planting needs, drawn as a handful of instanced meshes. */
function PlantingMeshes({ planting }: { planting: Planting }) {
  const g = geo()
  const { heads } = planting
  return (
    <>
      <Instances geometry={g.stem} material={plant.stem} items={planting.stems} />
      <Instances geometry={g.leaf} material={plant.leaf} items={planting.leaves} />
      <Instances geometry={g.disc} material={plant.petal} items={heads.disc} />
      <Instances geometry={g.sun} material={plant.petal} items={heads.sun} />
      <Instances geometry={g.star} material={plant.petal} items={heads.star} />
      <Instances geometry={g.cup} material={plant.petal} items={heads.cup} />
      <Instances geometry={g.rose} material={plant.petal} items={heads.rose} />
      <Instances geometry={g.spike} material={plant.petal} items={heads.spike} />
      <Instances geometry={g.ball} material={plant.petal} items={heads.ball} />
      <Instances geometry={g.discCenter} material={plant.center} items={planting.centers} />
      <Instances geometry={g.sunCenter} material={plant.center} items={planting.sunCenters} />
      <Instances geometry={g.bush} material={plant.bush} items={planting.bushes} receive />
      <Instances geometry={g.berry} material={plant.dot} items={planting.dots} cast={false} />
      <Instances geometry={g.trunk} material={plant.trunk} items={planting.trunks} />
      <Instances geometry={g.canopy} material={plant.canopy} items={planting.canopies} receive />
      <Instances geometry={g.berry} material={plant.canopy} items={planting.blossoms} cast={false} />
      <Instances geometry={g.pot} material={materials.clay} items={planting.pots} receive />
      <Instances geometry={g.tuft} material={plant.grass} items={planting.tufts} cast={false} />
    </>
  )
}

/** Wooden plant marker at the front corner of a bed. */
function Sign({ bed, count, at }: { bed: BedLayout; count: number; at: Vec3 }) {
  const material = useMemo(
    () =>
      new MeshStandardMaterial({
        map: signTexture(bed.label, `${count} blooms`),
        roughness: 0.85,
      }),
    [bed.label, count]
  )
  return (
    <group position={at} rotation={[0, -0.25, 0]}>
      <Block size={[0.04, 0.42, 0.04]} position={[0, 0.21, -0.01]} material={materials.woodDark} />
      <mesh position={[0, 0.42, 0]} rotation={[-0.18, 0, 0]} castShadow raycast={noRaycast}>
        <boxGeometry args={[0.46, 0.23, 0.025]} />
        <meshStandardMaterial attach="material-0" color="#8a6a50" />
        <meshStandardMaterial attach="material-1" color="#8a6a50" />
        <meshStandardMaterial attach="material-2" color="#8a6a50" />
        <meshStandardMaterial attach="material-3" color="#8a6a50" />
        <primitive object={material} attach="material-4" />
        <meshStandardMaterial attach="material-5" color="#7a5b43" />
      </mesh>
    </group>
  )
}

/** Soil slab with an edging of stone or timber. */
function Bedding({
  bed,
  height = 0.12,
  edge = materials.stoneDark,
}: {
  bed: BedLayout
  height?: number
  edge?: MeshStandardMaterial
}) {
  const { width: w, depth: d } = bed
  const t = 0.08
  return (
    <group>
      <Block size={[w - t, height - 0.02, d - t]} position={[0, (height - 0.02) / 2, 0]} material={materials.soil} cast={false} />
      <Block size={[w, height, t]} position={[0, height / 2, d / 2 - t / 2]} material={edge} />
      <Block size={[w, height, t]} position={[0, height / 2, -d / 2 + t / 2]} material={edge} />
      <Block size={[t, height, d - 2 * t]} position={[w / 2 - t / 2, height / 2, 0]} material={edge} />
      <Block size={[t, height, d - 2 * t]} position={[-w / 2 + t / 2, height / 2, 0]} material={edge} />
    </group>
  )
}

/* ------------------------------------------------------------------ */
/* Bed-specific decor                                                   */
/* ------------------------------------------------------------------ */

/** White arch at the back of the rose bed, climbing with roses. */
function RoseArch({ z }: { z: number }) {
  const g = geo()
  const { roses, leaves } = useMemo(() => {
    const random = rng("arch")
    const roses: Inst[] = []
    const leaves: Inst[] = []
    const colors = ["#c8343f", "#e9a3a9", "#f6efe6", "#d65a6f"]
    const along = (t: number): Vec3 => {
      // 0..1 up the left post, over the arc, down the right post.
      if (t < 0.3) return [-0.55, (t / 0.3) * 1.55, 0]
      if (t > 0.7) return [0.55, ((1 - t) / 0.3) * 1.55, 0]
      const a = Math.PI * (1 - (t - 0.3) / 0.4)
      return [Math.cos(a) * 0.55, 1.55 + Math.sin(a) * 0.55, 0]
    }
    for (let i = 0; i < 70; i++) {
      const t = 0.05 + random() * 0.9
      const [x, y, zz] = along(t)
      const jitter = (k: number) => (random() - 0.5) * k
      if (i % 3 === 0) {
        roses.push({
          p: [x + jitter(0.12), y + jitter(0.1), zz + 0.05 + jitter(0.08)],
          r: [1.2 + jitter(0.6), random() * 6, 0],
          s: 0.055 + random() * 0.02,
          c: colors[i % colors.length],
        })
      }
      leaves.push({
        p: [x + jitter(0.14), y + jitter(0.12), zz + jitter(0.12)],
        r: [jitter(1.2), random() * 6, jitter(1.2)],
        s: 0.12 + random() * 0.05,
        c: random() > 0.5 ? "#4f7046" : "#5f8250",
      })
    }
    return { roses, leaves }
  }, [])

  return (
    <group position={[0, 0.12, z]}>
      <Block size={[0.06, 1.55, 0.06]} position={[-0.55, 0.775, 0]} material={materials.frame} />
      <Block size={[0.06, 1.55, 0.06]} position={[0.55, 0.775, 0]} material={materials.frame} />
      <mesh position={[0, 1.55, 0]} material={materials.frame} castShadow raycast={noRaycast}>
        <torusGeometry args={[0.55, 0.03, 8, 28, Math.PI]} />
      </mesh>
      <Instances geometry={g.leaf} material={plant.leafStill} items={leaves} />
      <Instances geometry={g.rose} material={plant.petalStill} items={roses} />
    </group>
  )
}

function PicketFence({ width, z }: { width: number; z: number }) {
  const pickets = Math.floor(width / 0.16)
  return (
    <group position={[0, 0, z]}>
      {Array.from({ length: pickets }, (_, i) => (
        <Block
          key={i}
          size={[0.07, 0.62 + (i % 2) * 0.05, 0.025]}
          position={[-width / 2 + 0.08 + i * 0.16, 0.31, 0]}
          material={materials.frame}
        />
      ))}
      <Block size={[width, 0.05, 0.02]} position={[0, 0.2, -0.02]} material={materials.frame} />
      <Block size={[width, 0.05, 0.02]} position={[0, 0.48, -0.02]} material={materials.frame} />
    </group>
  )
}

function Birdhouse({ at }: { at: Vec3 }) {
  return (
    <group position={at}>
      <Block size={[0.05, 1.45, 0.05]} position={[0, 0.72, 0]} material={materials.woodDark} />
      <Block size={[0.24, 0.26, 0.22]} position={[0, 1.57, 0]} material={materials.frame} />
      <mesh position={[0, 1.76, 0]} rotation={[0, Math.PI / 4, 0]} material={materials.clay} castShadow raycast={noRaycast}>
        <coneGeometry args={[0.22, 0.16, 4]} />
      </mesh>
      <mesh position={[0, 1.58, 0.112]} raycast={noRaycast}>
        <circleGeometry args={[0.035, 16]} />
        <meshBasicMaterial color="#2b211b" />
      </mesh>
    </group>
  )
}

function Conifer({ at, height }: { at: Vec3; height: number }) {
  const g = geo()
  const tiers = [0, 0.3, 0.55]
  return (
    <group position={at}>
      <mesh geometry={g.trunk} material={materials.bark} scale={[0.05, 0.25, 0.05]} castShadow raycast={noRaycast} />
      {tiers.map((t, i) => (
        <mesh
          key={i}
          geometry={g.cone}
          position={[0, 0.18 + t * height, 0]}
          scale={[0.36 * (1 - t * 0.85), height * 0.55, 0.36 * (1 - t * 0.85)]}
          castShadow
          receiveShadow
          raycast={noRaycast}
        >
          <meshStandardMaterial color={i === 1 ? "#3b5a42" : "#355139"} roughness={1} />
        </mesh>
      ))}
    </group>
  )
}

/** Glasshouse for the exotic bed: frame, panes and a warm night glow. */
function Glasshouse({ bed }: { bed: BedLayout }) {
  const w = bed.width + 0.4
  const d = bed.depth + 0.4
  const wall = 1.9
  const peak = 0.75
  const roofLen = Math.hypot(w / 2, peak)
  const roofTilt = Math.atan2(peak, w / 2)
  const light = useRef<PointLight>(null)
  const posts = [-w / 2, -w / 6, w / 6, w / 2]

  useFrame(() => {
    if (light.current) light.current.intensity = 2.4 * runtime.night
  })

  return (
    <group>
      <Block size={[w + 0.12, 0.06, d + 0.12]} position={[0, 0.03, 0]} material={materials.stone} cast={false} />
      {/* Corner and mid posts, front and back */}
      {posts.flatMap((x) =>
        [-d / 2, d / 2].map((z) => (
          <Block key={`${x}-${z}`} size={[0.05, wall, 0.05]} position={[x, wall / 2, z]} material={materials.frame} />
        ))
      )}
      {[-d / 2, 0, d / 2].flatMap((z) =>
        [-w / 2, w / 2].map((x) => (
          <Block key={`s${x}-${z}`} size={[0.05, wall, 0.05]} position={[x, wall / 2, z]} material={materials.frame} />
        ))
      )}
      {/* Eaves and ridge */}
      {[-w / 2, w / 2].map((x) => (
        <Block key={`e${x}`} size={[0.06, 0.06, d + 0.05]} position={[x, wall, 0]} material={materials.frame} />
      ))}
      <Block size={[0.07, 0.07, d + 0.1]} position={[0, wall + peak, 0]} material={materials.frame} />
      {/* Rafters */}
      {[-d / 2, -d / 6, d / 6, d / 2].flatMap((z) =>
        [-1, 1].map((side) => (
          <Block
            key={`r${z}-${side}`}
            size={[roofLen, 0.04, 0.04]}
            position={[(side * w) / 4, wall + peak / 2, z]}
            rotation={[0, 0, -side * roofTilt]}
            material={materials.frame}
          />
        ))
      )}
      {/* Glass */}
      <group>
        {[-d / 2, d / 2].map((z) => (
          <mesh key={`gz${z}`} position={[0, wall / 2, z]} material={materials.glass} raycast={noRaycast}>
            <planeGeometry args={[w, wall]} />
          </mesh>
        ))}
        {[-w / 2, w / 2].map((x) => (
          <mesh key={`gx${x}`} position={[x, wall / 2, 0]} rotation={[0, Math.PI / 2, 0]} material={materials.glass} raycast={noRaycast}>
            <planeGeometry args={[d, wall]} />
          </mesh>
        ))}
        {[-1, 1].map((side) => (
          <mesh
            key={`roof${side}`}
            position={[(side * w) / 4, wall + peak / 2, 0]}
            rotation={[0, 0, -side * roofTilt]}
            material={materials.glass}
            raycast={noRaycast}
          >
            <boxGeometry args={[roofLen, 0.005, d]} />
          </mesh>
        ))}
        {/* Gable triangles */}
        {[-d / 2, d / 2].map((z) => (
          <mesh key={`gable${z}`} position={[0, wall, z]} material={materials.glass} raycast={noRaycast}>
            <shapeGeometry args={[gable(w, peak)]} />
          </mesh>
        ))}
      </group>
      {/* Raised bed inside */}
      <Bedding bed={{ ...bed, width: bed.width - 0.3, depth: bed.depth - 0.5 }} height={0.24} edge={materials.clay} />
      {!runtime.lite && (
        <pointLight ref={light} position={[0, 1.5, 0]} color="#ffc98a" distance={6} decay={2} intensity={0} />
      )}
    </group>
  )
}

function gable(w: number, peak: number) {
  const s = new Shape()
  s.moveTo(-w / 2, 0)
  s.lineTo(w / 2, 0)
  s.lineTo(0, peak)
  s.closePath()
  return s
}

/* ------------------------------------------------------------------ */
/* Beds                                                                 */
/* ------------------------------------------------------------------ */

function Bed({ bed }: { bed: BedLayout }) {
  const flowers = useMemo(
    () => allFlowers.filter((flower) => flower.category === bed.category),
    [bed.category]
  )
  const style = bed.category

  const ground =
    style === "herbs & foliage"
      ? 0.34
      : style === "wildflowers"
        ? 0.02
        : style === "exotic"
          ? 0.24
          : 0.12

  const planting = useMemo(() => {
    if (style === "exotic") {
      const p = plantBed(bed, flowers, {
        area: [-bed.width / 2 + 0.35, bed.width / 2 - 0.35, -bed.depth / 2 + 0.4, bed.depth / 2 - 0.4],
        clump: 3,
      })
      // Big tropical leaves along the back and in the corners.
      const random = rng("tropics")
      const fans: [number, number][] = [
        [-1.25, -0.62], [-0.55, -0.7], [0.2, -0.66], [0.95, -0.7], [1.3, 0.1], [-1.3, 0.25],
      ]
      for (const [fx, fz] of fans) {
        for (let k = 0; k < 7; k++) {
          p.leaves.push({
            p: [fx, 0.02, fz],
            r: [0, (k / 7) * Math.PI * 2 + random() * 0.4, 0.75 + random() * 0.35],
            s: 0.45 + random() * 0.25,
            c: random() > 0.5 ? "#3f6e45" : "#4f7f4a",
          })
        }
      }
      return p
    }
    if (style === "wildflowers") {
      const p = plantBed(bed, flowers, { clump: 5 })
      const random = rng("meadow-grass")
      for (let i = 0; i < 70; i++) {
        p.tufts.push({
          p: [(random() - 0.5) * bed.width, 0, (random() - 0.5) * bed.depth],
          r: [0, random() * 6, 0],
          s: [1, 0.22 + random() * 0.2, 1],
          c: random() > 0.5 ? "#7d9a62" : "#8fab6f",
        })
      }
      return p
    }
    if (style === "autumn & winter") {
      const p = plantBed(bed, flowers)
      const random = rng("fallen")
      const colors = ["#c46a2b", "#a8432a", "#d89a3a", "#8a5a2b"]
      for (let i = 0; i < 40; i++) {
        p.dots.push({
          p: [(random() - 0.5) * (bed.width - 0.2), 0.005, (random() - 0.5) * (bed.depth - 0.2)],
          s: [0.03, 0.004, 0.02],
          r: [0, random() * 6, 0],
          c: colors[i % colors.length],
        })
      }
      return p
    }
    if (style === "romance") {
      const p = plantBed(bed, flowers)
      // A low box hedge along the front edge.
      for (let i = 0; i < 11; i++) {
        p.bushes.push({
          p: [-bed.width / 2 + 0.14 + i * ((bed.width - 0.28) / 10), 0.1, bed.depth / 2 - 0.02],
          s: [0.16, 0.13, 0.12],
          c: "#45663f",
        })
      }
      return p
    }
    return plantBed(bed, flowers)
  }, [bed, flowers, style])

  const { width: w, depth: d } = bed
  const glass = style === "exotic"

  return (
    <group position={bedCenter(bed)} rotation={[0, bedRotation(bed), 0]}>
      <Hotspot
        id={`bed-${bed.key}`}
        hit={glass ? [w + 0.5, 2.7, d + 0.5] : [w, style === "summer" ? 2 : 1.2, d]}
      >
        {style === "herbs & foliage" ? (
          <Bedding bed={bed} height={ground} edge={materials.wood} />
        ) : style === "wildflowers" ? (
          <mesh position={[0, 0.012, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[w / 2, d / 2, 1]} receiveShadow raycast={noRaycast}>
            <circleGeometry args={[1, 40]} />
            <meshStandardMaterial color="#77935f" roughness={1} />
          </mesh>
        ) : glass ? (
          <Glasshouse bed={bed} />
        ) : (
          <Bedding bed={bed} edge={style === "spring" ? materials.wood : materials.stoneDark} />
        )}

        <group position={[0, ground, 0]}>
          <PlantingMeshes planting={planting} />
        </group>

        {style === "romance" && <RoseArch z={-d / 2 - 0.12} />}
        {style === "summer" && <PicketFence width={w} z={-d / 2 - 0.12} />}
        {style === "wildflowers" && <Birdhouse at={[-w / 2 + 0.25, 0, -d / 2 + 0.2]} />}
        {style === "autumn & winter" && (
          <>
            <Conifer at={[-w / 2 - 0.25, 0, -d / 2 - 0.2]} height={1.7} />
            <Conifer at={[w / 2 + 0.2, 0, -d / 2 - 0.25]} height={1.35} />
          </>
        )}
      </Hotspot>
      <Sign
        bed={bed}
        count={flowers.length}
        at={glass ? [w / 2 - 0.1, 0, d / 2 + 0.55] : [w / 2 - 0.2, 0, d / 2 + 0.2]}
      />
    </group>
  )
}

export function Beds() {
  return (
    <>
      {beds.map((bed) => (
        <Bed key={bed.key} bed={bed} />
      ))}
    </>
  )
}
