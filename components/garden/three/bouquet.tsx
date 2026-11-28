"use client"

import { useMemo, useRef } from "react"
import { useFrame } from "@react-three/fiber"
import {
  Color,
  InstancedMesh,
  Matrix4,
  MeshStandardMaterial,
  Quaternion,
  Vector2,
  Vector3,
} from "three"

import { bench } from "@/lib/garden/layout"
import { gardenStore } from "@/lib/garden/store"
import { geo } from "./geometry"
import { Hotspot, noRaycast, runtime } from "./kit"
import { plant } from "./materials"
import { rng } from "./plants"

/** Stems drawn in the vase. Bigger counts are shown as a full bouquet. */
const MAX = 60

const gerbera = ["#d6363c", "#f3a0bd", "#f7a440", "#f6cf5a", "#f6f1e7", "#e4572e"]
const roses = ["#b8162a", "#c8243a", "#a3122a", "#d23a4a"]

const up = new Vector3(0, 1, 0)
const dir = new Vector3()
const pos = new Vector3()
const q = new Quaternion()
const scl = new Vector3()
const m = new Matrix4()
const tint = new Color()

type Slot = { dir: Vector3; length: number; spin: number; scale: number }

function slots(): Slot[] {
  const random = rng("bouquet")
  return Array.from({ length: MAX }, () => ({
    dir: new Vector3(),
    length: 0.3 + random() * 0.08,
    spin: random() * Math.PI * 2,
    scale: 0,
  }))
}

/** Fan n stems out of the vase mouth on a spiral, wider as n grows. */
function layout(list: Slot[], n: number) {
  const spread = Math.min(0.12 + 0.075 * Math.sqrt(n), 0.95)
  list.forEach((slot, i) => {
    if (i >= n) return
    const t = n === 1 ? 0 : Math.sqrt((i + 0.5) / n)
    const theta = spread * t
    const phi = i * 2.39996
    slot.dir.set(Math.sin(theta) * Math.cos(phi), Math.cos(theta), Math.sin(theta) * Math.sin(phi))
  })
}

export function Bouquet() {
  const g = geo()
  const stems = useRef<InstancedMesh>(null)
  const discs = useRef<InstancedMesh>(null)
  const centers = useRef<InstancedMesh>(null)
  const roseHeads = useRef<InstancedMesh>(null)
  const list = useMemo(() => slots(), [])
  const last = useRef({ key: "", settled: false })

  const vase = useMemo(
    () =>
      [
        [0.001, 0],
        [0.07, 0.005],
        [0.095, 0.06],
        [0.085, 0.13],
        [0.05, 0.19],
        [0.058, 0.22],
      ].map(([x, y]) => new Vector2(x, y)),
    []
  )
  const glaze = useMemo(
    () => new MeshStandardMaterial({ color: "#8ca69c", roughness: 0.35, metalness: 0.05 }),
    []
  )

  useFrame(({ gl }, dt) => {
    const { count, countList } = gardenStore.get()
    const n = Math.min(Math.max(parseInt(count, 10) || 1, 1), MAX)
    const key = `${countList}-${n}`
    if (key !== last.current.key) {
      last.current = { key, settled: false }
      layout(list, n)
      const isRose = countList === "rose"
      for (let i = 0; i < MAX; i++) {
        const c = isRose ? roses[i % roses.length] : gerbera[i % gerbera.length]
        discs.current?.setColorAt(i, tint.set(c))
        roseHeads.current?.setColorAt(i, tint.set(c))
        centers.current?.setColorAt(i, tint.set("#4a2e17"))
      }
      for (const mesh of [discs.current, roseHeads.current, centers.current]) {
        if (mesh?.instanceColor) mesh.instanceColor.needsUpdate = true
      }
    }
    if (last.current.settled) return

    const isRose = countList === "rose"
    const k = runtime.reduced ? 1 : 1 - Math.exp(-7 * Math.min(dt, 0.1))
    let moving = false
    const mouth = 0.21
    list.forEach((slot, i) => {
      const goal = i < n ? 1 : 0
      slot.scale += (goal - slot.scale) * k
      if (Math.abs(goal - slot.scale) > 0.002) moving = true
      const s = slot.scale
      q.setFromUnitVectors(up, slot.dir)
      // Stem: from inside the vase out along its direction.
      pos.set(0, mouth - 0.08, 0)
      scl.set(0.012 * (s > 0 ? 1 : 0), slot.length * s, 0.012 * (s > 0 ? 1 : 0))
      m.compose(pos, q, scl)
      stems.current?.setMatrixAt(i, m)
      // Head at the tip, facing out.
      dir.copy(slot.dir).multiplyScalar(slot.length * s)
      pos.set(dir.x, mouth - 0.08 + dir.y, dir.z)
      const head = isRose ? 0.075 : 0.07
      const hs = head * s
      m.compose(pos, q, scl.set(hs, hs, hs))
      discs.current?.setMatrixAt(i, isRose ? m.makeScale(0, 0, 0) : m)
      centers.current?.setMatrixAt(i, m)
      m.compose(pos, q, scl.set(hs, hs, hs))
      roseHeads.current?.setMatrixAt(i, isRose ? m : m.makeScale(0, 0, 0))
    })
    for (const mesh of [stems.current, discs.current, centers.current, roseHeads.current]) {
      if (!mesh) continue
      mesh.instanceMatrix.needsUpdate = true
      mesh.computeBoundingSphere()
    }
    // The stems cast shadows on the table, so redraw them as they grow.
    gl.shadowMap.needsUpdate = true
    if (!moving) last.current.settled = true
  })

  return (
    <Hotspot
      id="numbers"
      hit={[0.7, 0.75, 0.7]}
      hitAt={[0, bench.tableHeight, 0]}
      position={bench.table}
    >
      <group position={[0, bench.tableHeight, 0]}>
        <mesh material={glaze} castShadow receiveShadow raycast={noRaycast}>
          <latheGeometry args={[vase, 28]} />
        </mesh>
        <instancedMesh ref={stems} args={[g.stem, plant.still, MAX]} castShadow raycast={noRaycast}>
          <meshStandardMaterial attach="material" color="#5f8350" roughness={0.9} />
        </instancedMesh>
        <instancedMesh ref={discs} args={[g.disc, plant.petalStill, MAX]} castShadow raycast={noRaycast} />
        <instancedMesh ref={centers} args={[g.discCenter, plant.still, MAX]} raycast={noRaycast} />
        <instancedMesh ref={roseHeads} args={[g.rose, plant.petalStill, MAX]} castShadow raycast={noRaycast} />
      </group>
    </Hotspot>
  )
}
