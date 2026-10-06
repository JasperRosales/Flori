"use client"

import Image from "next/image"
import { Flower2 } from "lucide-react"
import * as React from "react"

import { getFlowerImage } from "@/lib/flowers"
import type { Flower } from "@/lib/flowers"
import { cn } from "@/lib/utils"

export function FlowerVisual({
  flower,
  className,
  imageClassName,
  priority = false,
}: {
  flower: Pick<Flower, "slug" | "name">
  className?: string
  imageClassName?: string
  priority?: boolean
}) {
  const image = getFlowerImage(flower.slug)
  const [imageFailed, setImageFailed] = React.useState(false)

  return (
    <div
      className={cn(
        "neu-3d-photo neu-raised-soft relative flex shrink-0 items-center justify-center overflow-hidden bg-gradient-to-br from-secondary/80 via-card to-accent/35",
        className
      )}
    >
      {image && !imageFailed ? (
        <Image
          src={image}
          alt={`${flower.name} flower`}
          fill
          sizes="(max-width: 640px) 96px, 128px"
          priority={priority}
          loading={priority ? "eager" : "lazy"}
          className={cn("object-cover", imageClassName)}
          onError={() => setImageFailed(true)}
        />
      ) : (
        <Flower2 aria-hidden="true" className="size-1/2 text-primary" strokeWidth={1.5} />
      )}
    </div>
  )
}
