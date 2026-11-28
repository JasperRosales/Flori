"use client"

import { useLayoutEffect, useRef, type ReactNode } from "react"
import { useFrame, type ThreeEvent } from "@react-three/fiber"
import {
  Color,
  Group,
  InstancedMesh,
  Object3D,
  Vector3,
  type BufferGeometry,
  type Material,
} from "three"

import { gardenStore } from "@/lib/garden/store"
import type { Vec3 } from "@/lib/garden/layout"
import type { Inst } from "./plants"
import { materials } from "./materials"

/** Shared, per-frame values every part of the scene can read. */
export const runtime = {
  /** First frame time, once the scene is up. -1 until then. */
  start: -1,
  reduced: false,
  /** Touch devices: fewer lights and pixels. Set before the first render. */
  lite: false,
  /** 0 = day, 1 = night; eases when the theme changes. */
  night: 0,
}

export const noRaycast = () => null

const dummy = new Object3D()
const tint = new Color()

/** One instanced mesh from a list of placements. */
export function Instances({
  geometry,
  material,
  items,
  cast = true,
  receive = false,
}: {
  geometry: BufferGeometry
  material: Material
  items: Inst[]
  cast?: boolean
  receive?: boolean
}) {
  const ref = useRef<InstancedMesh>(null)
  useLayoutEffect(() => {
    const mesh = ref.current
    if (!mesh) return
    items.forEach((item, i) => {
      dummy.position.set(...item.p)
      dummy.rotation.set(...(item.r ?? [0, 0, 0]))
      if (typeof item.s === "number") dummy.scale.setScalar(item.s)
      else dummy.scale.set(...item.s)
      dummy.updateMatrix()
      mesh.setMatrixAt(i, dummy.matrix)
      if (item.c) mesh.setColorAt(i, tint.set(item.c))
    })
    mesh.instanceMatrix.needsUpdate = true
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
    mesh.computeBoundingSphere()
  }, [items])

  if (!items.length) return null
  return (
    <instancedMesh
      ref={ref}
      args={[geometry, material, items.length]}
      castShadow={cast}
      receiveShadow={receive}
      raycast={noRaycast}
    />
  )
}

const scaleTarget = new Vector3()

/**
 * Wraps part of the garden so it can be hovered and clicked to cut to
 * its camera. Only the invisible hit box takes the pointer, so the many
 * small meshes inside never get raycast.
 */
export function Hotspot({
  id,
  children,
  hit,
  hitAt = [0, 0, 0],
  position,
  rotation,
  onSelect,
}: {
  id: string
  children: ReactNode
  /** Size of the box that catches the pointer. */
  hit: Vec3
  hitAt?: Vec3
  position?: Vec3
  rotation?: Vec3
  /** Defaults to cutting to the camera with this id. */
  onSelect?: () => void
}) {
  const ref = useRef<Group>(null)
  useFrame(({ gl }, dt) => {
    const group = ref.current
    if (!group) return
    const k = gardenStore.get().hovered === id ? 1.025 : 1
    if (Math.abs(group.scale.x - k) < 1e-4) return
    group.scale.lerp(scaleTarget.set(k, k, k), 1 - Math.exp(-12 * dt))
    if (Math.abs(group.scale.x - k) < 1e-4) group.scale.setScalar(k)
    gl.shadowMap.needsUpdate = true
  })

  const over = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation()
    gardenStore.set({ hovered: id })
    document.body.style.cursor = "pointer"
  }
  const out = () => {
    if (gardenStore.get().hovered === id) gardenStore.set({ hovered: null })
    document.body.style.cursor = ""
  }
  const click = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation()
    // A drag in free look should orbit, not navigate.
    if (e.delta > 6) return
    document.body.style.cursor = ""
    if (onSelect) onSelect()
    else gardenStore.goTo(id)
  }

  return (
    <group position={position} rotation={rotation}>
      <group ref={ref}>{children}</group>
      <mesh
        position={[hitAt[0], hitAt[1] + hit[1] / 2, hitAt[2]]}
        material={materials.hidden}
        onPointerOver={over}
        onPointerOut={out}
        onClick={click}
      >
        <boxGeometry args={hit} />
      </mesh>
    </group>
  )
}

/** Plain box with shadows, for structures. */
export function Block({
  size,
  position,
  rotation,
  material,
  cast = true,
}: {
  size: Vec3
  position?: Vec3
  rotation?: Vec3
  material: Material
  cast?: boolean
}) {
  return (
    <mesh
      position={position}
      rotation={rotation}
      material={material}
      castShadow={cast}
      receiveShadow
      raycast={noRaycast}
    >
      <boxGeometry args={size} />
    </mesh>
  )
}
