"use client"

import { useMemo, useRef } from "react"
import { useFrame } from "@react-three/fiber"
import {
  AdditiveBlending,
  BackSide,
  Color,
  DoubleSide,
  Group,
  InstancedMesh,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  Object3D,
  ShaderMaterial,
  Shape,
  ShapeGeometry,
  Vector2,
} from "three"

import { beds, bedCenter, bedToWorld, bench, garden, getBed, type Vec3 } from "@/lib/garden/layout"
import { geo } from "./geometry"
import { Block, Hotspot, Instances, noRaycast, runtime } from "./kit"
import { materials, plant, sky } from "./materials"
import { rng, type Inst } from "./plants"
import { dialTexture, glowTexture, grassTexture, gravelTexture, pavingTexture } from "./textures"

/* ------------------------------------------------------------------ */
/* Sky                                                                  */
/* ------------------------------------------------------------------ */

const dayTop = new Color(sky.day.top)
const dayHorizon = new Color(sky.day.horizon)
const nightTop = new Color(sky.night.top)
const nightHorizon = new Color(sky.night.horizon)

export function Sky() {
  const material = useMemo(
    () =>
      new ShaderMaterial({
        side: BackSide,
        depthWrite: false,
        fog: false,
        uniforms: {
          top: { value: dayTop.clone() },
          horizon: { value: dayHorizon.clone() },
          night: { value: 0 },
        },
        vertexShader: /* glsl */ `
          varying vec3 vDir;
          void main() {
            vDir = normalize(position);
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }`,
        fragmentShader: /* glsl */ `
          uniform vec3 top;
          uniform vec3 horizon;
          uniform float night;
          varying vec3 vDir;
          float hash(vec3 p) { return fract(sin(dot(p, vec3(12.9898, 78.233, 45.164))) * 43758.5453); }
          void main() {
            float h = clamp(vDir.y, 0.0, 1.0);
            vec3 col = mix(horizon, top, pow(h, 0.55));
            // Stars at night, only above the treeline.
            vec3 cell = floor(vDir * 220.0);
            float star = step(0.9965, hash(cell)) * smoothstep(0.08, 0.3, vDir.y);
            col += vec3(star) * night * 0.85;
            gl_FragColor = vec4(col, 1.0);
            #include <colorspace_fragment>
          }`,
      }),
    []
  )

  const dome = useRef<Mesh>(null)
  useFrame(() => {
    const shader = dome.current?.material as ShaderMaterial | undefined
    if (!shader) return
    const n = runtime.night
    shader.uniforms.top.value.copy(dayTop).lerp(nightTop, n)
    shader.uniforms.horizon.value.copy(dayHorizon).lerp(nightHorizon, n)
    shader.uniforms.night.value = n
  })

  return (
    <mesh ref={dome} material={material} raycast={noRaycast} renderOrder={-1}>
      <sphereGeometry args={[70, 32, 16]} />
    </mesh>
  )
}

/** Moon disc, faded in at night. */
export function Moon() {
  const material = useMemo(
    () =>
      new MeshBasicMaterial({
        map: glowTexture(),
        color: "#f4f0e6",
        transparent: true,
        opacity: 0,
        depthWrite: false,
        fog: false,
        toneMapped: false,
      }),
    []
  )
  useFrame(() => material.setValues({ opacity: runtime.night }))
  return (
    <mesh position={[30, 20, -46]} rotation={[0, -0.55, 0]} material={material} raycast={noRaycast}>
      <planeGeometry args={[9, 9]} />
    </mesh>
  )
}

/* ------------------------------------------------------------------ */
/* Ground, paths, plaza                                                 */
/* ------------------------------------------------------------------ */

export function Ground() {
  const grass = useMemo(() => {
    const m = materials.grass.clone()
    m.map = grassTexture()
    return m
  }, [])
  const gravel = useMemo(() => {
    const m = materials.gravel.clone()
    m.map = gravelTexture()
    return m
  }, [])
  const plaza = useMemo(() => {
    const m = materials.stone.clone()
    m.map = pavingTexture()
    m.color.set("#ffffff")
    return m
  }, [])

  const { inner, outer } = garden.ringPath
  const exotic = getBed("exotic")!
  const glassFront = exotic.radius - exotic.depth / 2 - 0.25
  const gatePathLength = garden.gateZ + 4 - garden.plazaRadius + 0.2

  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} material={grass} receiveShadow raycast={noRaycast}>
        <circleGeometry args={[70, 64]} />
      </mesh>
      <mesh position={[0, 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]} material={gravel} receiveShadow raycast={noRaycast}>
        <ringGeometry args={[inner, outer, 96]} />
      </mesh>
      <mesh
        position={[0, 0.006, garden.plazaRadius - 0.2 + gatePathLength / 2]}
        rotation={[-Math.PI / 2, 0, 0]}
        material={gravel}
        receiveShadow
        raycast={noRaycast}
      >
        <planeGeometry args={[1.3, gatePathLength]} />
      </mesh>
      <mesh
        position={[0, 0.006, -(outer + glassFront) / 2 + 0.1]}
        rotation={[-Math.PI / 2, 0, 0]}
        material={gravel}
        receiveShadow
        raycast={noRaycast}
      >
        <planeGeometry args={[1, glassFront - outer + 0.4]} />
      </mesh>
      <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]} material={plaza} receiveShadow raycast={noRaycast}>
        <circleGeometry args={[garden.plazaRadius, 64]} />
      </mesh>
      {/* Kerb around the plaza */}
      <mesh position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]} material={materials.stoneDark} receiveShadow raycast={noRaycast}>
        <ringGeometry args={[garden.plazaRadius - 0.06, garden.plazaRadius + 0.02, 96]} />
      </mesh>
    </group>
  )
}

/* ------------------------------------------------------------------ */
/* Hedge, trees and lawn grass                                          */
/* ------------------------------------------------------------------ */

const deg = Math.PI / 180

export function Hedge() {
  const items = useMemo(() => {
    const random = rng("hedge")
    const list: Inst[] = []
    const r = garden.hedgeRadius
    const step = 0.5 / r
    for (let a = -Math.PI; a < Math.PI; a += step) {
      if (Math.abs(a) < garden.gateGap * deg) continue
      const jitter = (k: number) => (random() - 0.5) * k
      list.push({
        p: [Math.sin(a) * r, 0.55 + jitter(0.08), Math.cos(a) * r],
        r: [jitter(0.4), random() * 6, jitter(0.4)],
        s: [0.5 + jitter(0.08), 0.72 + jitter(0.12), 0.45 + jitter(0.08)],
        c: random() > 0.5 ? "#4d6a4d" : "#557355",
      })
    }
    return list
  }, [])
  return <Instances geometry={geo().bush} material={plant.still} items={items} receive />
}

type Tree = { at: Vec3; height: number; spread: number; color: string; blossom?: string }

const trees: Tree[] = (() => {
  const random = rng("trees")
  const list: Tree[] = []
  for (let i = 0; i < 22; i++) {
    const a = (i / 22) * Math.PI * 2 + (random() - 0.5) * 0.2
    if (Math.abs(Math.atan2(Math.sin(a), Math.cos(a))) < 0.35) continue
    const r = 10.4 + random() * 5
    list.push({
      at: [Math.sin(a) * r, 0, Math.cos(a) * r],
      height: 2.2 + random() * 1.8,
      spread: 1.3 + random() * 0.9,
      color: ["#5a7a4f", "#64824f", "#4f6e4a", "#6f8a55"][i % 4],
    })
  }
  const spring = getBed("spring")!
  list.push({ at: bedToWorld(spring, [0.9, 0, -2.3]), height: 2.3, spread: 1.25, color: "#efc2cf", blossom: "#f8dbe3" })
  const meadow = getBed("wildflowers")!
  list.push({ at: bedToWorld(meadow, [-1.5, 0, -2.9]), height: 2.1, spread: 0.95, color: "#f3eee4", blossom: "#e9b9c4" })
  return list
})()

export function Trees() {
  const g = geo()
  const { trunks, canopies, blossoms } = useMemo(() => {
    const random = rng("canopies")
    const trunks: Inst[] = []
    const canopies: Inst[] = []
    const blossoms: Inst[] = []
    for (const t of trees) {
      const [x, , z] = t.at
      trunks.push({ p: t.at, s: [0.12, t.height * 0.75, 0.12], c: "#6f5a4a" })
      for (let k = 0; k < 4; k++) {
        const a = k * 1.9 + random()
        const off = k === 0 ? 0 : t.spread * 0.55
        const s = t.spread * (k === 0 ? 1 : 0.7)
        const p: Vec3 = [x + Math.cos(a) * off, t.height * (k === 0 ? 0.95 : 0.75), z + Math.sin(a) * off]
        canopies.push({ p, r: [0, random() * 6, 0], s: [s, s * 0.82, s], c: t.color })
        if (t.blossom) {
          for (let b = 0; b < 70; b++) {
            const th = random() * Math.PI * 2
            const ph = Math.acos(1 - random() * 1.3)
            blossoms.push({
              p: [p[0] + Math.sin(ph) * Math.cos(th) * s, p[1] + Math.cos(ph) * s * 0.8, p[2] + Math.sin(ph) * Math.sin(th) * s],
              s: 0.028 + random() * 0.022,
              c: t.blossom,
            })
          }
        }
      }
    }
    return { trunks, canopies, blossoms }
  }, [])
  return (
    <>
      <Instances geometry={g.trunk} material={plant.trunk} items={trunks} />
      <Instances geometry={g.canopy} material={plant.canopy} items={canopies} receive />
      <Instances geometry={g.berry} material={plant.canopy} items={blossoms} cast={false} />
    </>
  )
}

/** Tufts of longer grass on the lawn, kept off paths and beds. */
export function LawnTufts() {
  const items = useMemo(() => {
    const random = rng("tufts")
    const list: Inst[] = []
    const centers = beds.map((bed) => ({ c: bedCenter(bed), r: Math.max(bed.width, bed.depth) * 0.62 + 0.25 }))
    let tries = 0
    while (list.length < 900 && tries++ < 6000) {
      const a = random() * Math.PI * 2
      const r = garden.plazaRadius + 0.1 + Math.sqrt(random()) * 14
      const x = Math.sin(a) * r
      const z = Math.cos(a) * r
      if (r > garden.ringPath.inner - 0.05 && r < garden.ringPath.outer + 0.1) continue
      if (Math.abs(x) < 0.8 && z > 0) continue
      if (Math.abs(x) < 0.65 && z < 0 && r < 6) continue
      if (Math.abs(r - garden.hedgeRadius) < 0.7) continue
      if (centers.some(({ c, r: br }) => Math.hypot(x - c[0], z - c[2]) < br)) continue
      list.push({
        p: [x, 0, z],
        r: [0, random() * 6, 0],
        s: [1, 0.16 + random() * 0.18, 1],
        c: random() > 0.5 ? "#7b9762" : "#8aa56e",
      })
    }
    return list
  }, [])
  return <Instances geometry={geo().tuft} material={plant.grass} items={items} cast={false} />
}

/* ------------------------------------------------------------------ */
/* Gate                                                                 */
/* ------------------------------------------------------------------ */

export function Gate() {
  const g = geo()
  const z = garden.gateZ
  const { leaves, roses } = useMemo(() => {
    const random = rng("gate")
    const leaves: Inst[] = []
    const roses: Inst[] = []
    for (let i = 0; i < 120; i++) {
      const t = random()
      let p: Vec3
      if (t < 0.32) p = [-0.95, (t / 0.32) * 2.25, 0]
      else if (t > 0.68) p = [0.95, ((1 - t) / 0.32) * 2.25, 0]
      else {
        const a = Math.PI * (1 - (t - 0.32) / 0.36)
        p = [Math.cos(a) * 0.95, 2.25 + Math.sin(a) * 0.95, 0]
      }
      const j = () => (random() - 0.5) * 0.2
      leaves.push({ p: [p[0] + j(), p[1] + j(), p[2] + j()], r: [j() * 8, random() * 6, j() * 8], s: 0.14 + random() * 0.06, c: random() > 0.5 ? "#4b6d44" : "#5d8050" })
      if (i % 4 === 0 && p[1] > 0.6) {
        roses.push({ p: [p[0] + j(), p[1] + j(), p[2] + 0.08], r: [1.3, random() * 6, 0], s: 0.06 + random() * 0.02, c: ["#c8343f", "#efb3b8", "#f6efe6", "#e07a86"][i % 4] })
      }
    }
    return { leaves, roses }
  }, [])

  return (
    <Hotspot id="home" hit={[2.6, 3.4, 0.8]} position={[0, 0, z]}>
      <Block size={[0.14, 2.25, 0.14]} position={[-0.95, 1.125, 0]} material={materials.frame} />
      <Block size={[0.14, 2.25, 0.14]} position={[0.95, 1.125, 0]} material={materials.frame} />
      <mesh position={[0, 2.25, 0]} material={materials.frame} castShadow raycast={noRaycast}>
        <torusGeometry args={[0.95, 0.06, 10, 40, Math.PI]} />
      </mesh>
      {/* Gate leaves, swung open into the garden */}
      {[-1, 1].map((side) => (
        <group key={side} position={[side * 0.88, 0, -0.02]} rotation={[0, side * -1.25, 0]}>
          {Array.from({ length: 6 }, (_, i) => (
            <Block key={i} size={[0.06, 0.95 + (i === 5 ? 0 : 0.04 * Math.sin((i / 5) * Math.PI)), 0.03]} position={[-side * (0.06 + i * 0.15), 0.55, 0]} material={materials.frame} />
          ))}
          <Block size={[0.86, 0.05, 0.03]} position={[-side * 0.43, 0.3, -0.02]} material={materials.frame} />
          <Block size={[0.86, 0.05, 0.03]} position={[-side * 0.43, 0.85, -0.02]} material={materials.frame} />
        </group>
      ))}
      <Instances geometry={g.leaf} material={plant.leafStill} items={leaves} />
      <Instances geometry={g.rose} material={plant.petalStill} items={roses} />
    </Hotspot>
  )
}

/* ------------------------------------------------------------------ */
/* Lanterns                                                             */
/* ------------------------------------------------------------------ */

const lanternSpots: Vec3[] = [
  ...[4.9, 6.9].flatMap((z): Vec3[] => [
    [-0.88, 0, z],
    [0.88, 0, z],
  ]),
  // Plaza lamps, kept clear of the bench-and-bouquet shot.
  ...[40, -40, -95, -145].map((a): Vec3 => [Math.sin(a * deg) * 2.3, 0, Math.cos(a * deg) * 2.3]),
]

export function Lanterns() {
  const halo = useMemo(
    () =>
      new MeshBasicMaterial({
        map: glowTexture(),
        color: "#ffc77a",
        transparent: true,
        opacity: 0,
        blending: AdditiveBlending,
        depthWrite: false,
        toneMapped: false,
      }),
    []
  )
  const halos = useRef<Group>(null)
  useFrame(({ camera }) => {
    const n = runtime.night
    materials.lamp.emissiveIntensity = 2.4 * n
    halo.setValues({ opacity: 0.75 * n })
    for (const child of halos.current?.children ?? []) child.quaternion.copy(camera.quaternion)
  })

  return (
    <group>
      {lanternSpots.map((p, i) => (
        <group key={i} position={p}>
          <mesh material={materials.metal} position={[0, 0.5, 0]} castShadow raycast={noRaycast}>
            <cylinderGeometry args={[0.022, 0.03, 1, 8]} />
          </mesh>
          <Block size={[0.13, 0.17, 0.13]} position={[0, 1.08, 0]} material={materials.lamp} />
          <mesh material={materials.metal} position={[0, 1.2, 0]} castShadow raycast={noRaycast}>
            <coneGeometry args={[0.11, 0.08, 4]} />
          </mesh>
        </group>
      ))}
      <group ref={halos}>
        {lanternSpots.map((p, i) => (
          <mesh key={i} position={[p[0], 1.08, p[2]]} material={halo} raycast={noRaycast}>
            <planeGeometry args={[0.9, 0.9]} />
          </mesh>
        ))}
      </group>
    </group>
  )
}

/* ------------------------------------------------------------------ */
/* Sundial                                                              */
/* ------------------------------------------------------------------ */

export function Sundial() {
  const face = useMemo(() => new MeshStandardMaterial({ map: dialTexture(), roughness: 0.55, metalness: 0.35 }), [])
  const pedestal = useMemo(
    () =>
      [
        [0.32, 0],
        [0.32, 0.08],
        [0.2, 0.14],
        [0.14, 0.3],
        [0.12, 0.6],
        [0.18, 0.74],
        [0.28, 0.8],
        [0.28, 0.86],
      ].map(([x, y]) => new Vector2(x, y)),
    []
  )
  return (
    <Hotspot id="numbers" hit={[0.8, 1.1, 0.8]}>
      <mesh material={materials.stone} castShadow receiveShadow raycast={noRaycast}>
        <latheGeometry args={[pedestal, 24]} />
      </mesh>
      <mesh position={[0, 0.875, 0]} rotation={[-Math.PI / 2, 0, 0]} material={face} receiveShadow raycast={noRaycast}>
        <circleGeometry args={[0.27, 48]} />
      </mesh>
      <mesh position={[0, 0.875, 0.02]} rotation={[0, Math.PI / 2, 0]} material={materials.metal} castShadow raycast={noRaycast}>
        <extrudeGeometry args={[gnomon(), { depth: 0.012, bevelEnabled: false }]} />
      </mesh>
    </Hotspot>
  )
}

function gnomon() {
  const s = new Shape()
  s.moveTo(-0.2, 0)
  s.lineTo(0.18, 0)
  s.lineTo(-0.2, 0.2)
  s.closePath()
  return s
}

/* ------------------------------------------------------------------ */
/* Bench and table                                                      */
/* ------------------------------------------------------------------ */

export function BenchSet() {
  const slats = [0, 1, 2, 3]
  return (
    <>
      <group position={bench.position}>
        {/* Seat and back slats */}
        {slats.map((i) => (
          <Block key={`s${i}`} size={[1.3, 0.035, 0.08]} position={[0, 0.45, -0.15 + i * 0.1]} material={materials.wood} />
        ))}
        {slats.slice(0, 3).map((i) => (
          <Block key={`b${i}`} size={[1.3, 0.08, 0.03]} position={[0, 0.62 + i * 0.12, -0.24 - i * 0.025]} rotation={[-0.18, 0, 0]} material={materials.wood} />
        ))}
        {[-0.58, 0.58].map((x) => (
          <group key={x} position={[x, 0, 0]}>
            <Block size={[0.05, 0.45, 0.05]} position={[0, 0.225, 0.12]} material={materials.metal} />
            <Block size={[0.05, 0.92, 0.05]} position={[0, 0.46, -0.22]} rotation={[-0.12, 0, 0]} material={materials.metal} />
            <Block size={[0.05, 0.04, 0.44]} position={[0, 0.66, -0.02]} material={materials.metal} />
          </group>
        ))}
      </group>
      <group position={bench.table}>
        <mesh position={[0, bench.tableHeight - 0.015, 0]} material={materials.frame} castShadow receiveShadow raycast={noRaycast}>
          <cylinderGeometry args={[0.32, 0.32, 0.03, 32]} />
        </mesh>
        <mesh position={[0, bench.tableHeight / 2, 0]} material={materials.metal} castShadow raycast={noRaycast}>
          <cylinderGeometry args={[0.025, 0.03, bench.tableHeight, 10]} />
        </mesh>
        <mesh position={[0, 0.015, 0]} material={materials.metal} castShadow raycast={noRaycast}>
          <cylinderGeometry args={[0.2, 0.22, 0.03, 20]} />
        </mesh>
      </group>
    </>
  )
}

/* ------------------------------------------------------------------ */
/* Life: butterflies by day, fireflies by night                         */
/* ------------------------------------------------------------------ */

const butterflyColors = ["#f2a65a", "#f6f1e7", "#9ab7e0", "#f2c94c", "#e58bb0", "#f2a65a"]

export function Butterflies() {
  const group = useRef<Group>(null)
  const wing = useMemo(() => {
    const s = new Shape()
    s.moveTo(0, 0)
    s.bezierCurveTo(0.05, 0.06, 0.1, 0.05, 0.09, 0)
    s.bezierCurveTo(0.1, -0.05, 0.04, -0.06, 0, 0)
    // Lie flat, spanning +x from the body; the body points along z.
    return new ShapeGeometry(s, 6).rotateX(-Math.PI / 2)
  }, [])
  const paths = useMemo(
    () =>
      beds.slice(0, butterflyColors.length).map((bed, i) => ({
        center: bedCenter(bed),
        r: 0.6 + (i % 3) * 0.25,
        speed: 0.35 + (i % 4) * 0.08,
        phase: i * 1.7,
        material: new MeshStandardMaterial({ color: butterflyColors[i], side: DoubleSide, roughness: 0.7 }),
      })),
    []
  )

  useFrame(({ clock }) => {
    const root = group.current
    if (!root) return
    root.visible = runtime.night < 0.5
    const t = runtime.reduced ? 0 : clock.elapsedTime
    root.children.forEach((b, i) => {
      const p = paths[i]
      const a = t * p.speed + p.phase
      b.position.set(
        p.center[0] + Math.sin(a) * p.r,
        0.85 + Math.sin(a * 2.3) * 0.18,
        p.center[2] + Math.cos(a * 1.3) * p.r * 0.7
      )
      b.rotation.y = -a + Math.PI / 2
      const flap = Math.sin(t * 18 + i) * 0.9
      ;(b.children[0] as Mesh).rotation.z = flap
      ;(b.children[1] as Mesh).rotation.z = Math.PI - flap
    })
  })

  return (
    <group ref={group}>
      {paths.map((p, i) => (
        <group key={i}>
          <mesh geometry={wing} material={p.material} raycast={noRaycast} />
          <mesh geometry={wing} material={p.material} raycast={noRaycast} />
        </group>
      ))}
    </group>
  )
}

const fly = new Object3D()

export function Fireflies() {
  const count = 70
  const mesh = useRef<InstancedMesh>(null)
  const material = useMemo(
    () =>
      new MeshBasicMaterial({
        map: glowTexture(),
        color: "#f6e58d",
        transparent: true,
        opacity: 0,
        blending: AdditiveBlending,
        depthWrite: false,
        toneMapped: false,
      }),
    []
  )
  const seeds = useMemo(() => {
    const random = rng("fireflies")
    return Array.from({ length: count }, () => {
      const a = random() * Math.PI * 2
      const r = 1.5 + random() * 6.5
      return { x: Math.sin(a) * r, z: Math.cos(a) * r, y: 0.3 + random() * 1.4, p: random() * 10, s: 0.3 + random() * 0.5 }
    })
  }, [])

  // One instanced draw for the whole swarm.
  useFrame(({ clock, camera }) => {
    const swarm = mesh.current
    if (!swarm) return
    swarm.visible = runtime.night > 0.02
    if (!swarm.visible) return
    material.setValues({ opacity: runtime.night })
    const t = runtime.reduced ? 0 : clock.elapsedTime
    fly.quaternion.copy(camera.quaternion)
    seeds.forEach((s, i) => {
      fly.position.set(
        s.x + Math.sin(t * s.s + s.p) * 0.5,
        s.y + Math.sin(t * s.s * 1.7 + s.p) * 0.25,
        s.z + Math.cos(t * s.s * 0.8 + s.p) * 0.5
      )
      const blink = 0.5 + 0.5 * Math.sin(t * 2.2 + s.p * 3)
      fly.scale.setScalar(0.08 + blink * 0.1)
      fly.updateMatrix()
      swarm.setMatrixAt(i, fly.matrix)
    })
    swarm.instanceMatrix.needsUpdate = true
  })

  return (
    <instancedMesh
      ref={mesh}
      args={[undefined, material, count]}
      frustumCulled={false}
      raycast={noRaycast}
    >
      <planeGeometry args={[1, 1]} />
    </instancedMesh>
  )
}
