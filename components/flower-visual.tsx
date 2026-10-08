"use client"

import Image from "next/image"
import { Maximize2, X, Flower2 } from "lucide-react"
import * as React from "react"
import { createPortal } from "react-dom"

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
  const [isOpen, setIsOpen] = React.useState(false)

  function openViewer(event: React.MouseEvent | React.KeyboardEvent) {
    event.preventDefault()
    event.stopPropagation()
    setIsOpen(true)
  }

  function closeViewer() {
    setIsOpen(false)
  }

  React.useEffect(() => {
    if (!isOpen) {
      return
    }

    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setIsOpen(false)
      }
    }

    window.addEventListener("keydown", handleEscape)
    return () => window.removeEventListener("keydown", handleEscape)
  }, [isOpen])

  function handleKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    if (event.key === "Enter" || event.key === " ") {
      openViewer(event)
    }
  }

  return (
    <>
      <div
        role="button"
        tabIndex={0}
        aria-label={`View ${flower.name} image full screen`}
        onClick={openViewer}
        onKeyDown={handleKeyDown}
        className={cn(
          "group/visual cursor-zoom-in outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
          "neu-3d-photo neu-raised-soft relative flex shrink-0 items-center justify-center overflow-hidden bg-gradient-to-br from-secondary/80 via-card to-accent/35",
          className
        )}
      >
        {!imageFailed ? (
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
        <span className="pointer-events-none absolute right-1.5 bottom-1.5 rounded-full bg-card/80 p-1 text-foreground opacity-0 shadow-sm transition-opacity group-hover/visual:opacity-100">
          <Maximize2 aria-hidden="true" className="size-3" />
        </span>
      </div>
      {isOpen &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/75 p-4 backdrop-blur-sm sm:p-8"
            role="dialog"
            aria-modal="true"
            aria-label={`${flower.name} image viewer`}
            onClick={closeViewer}
          >
            <div
              className="relative flex max-h-full max-w-full items-center justify-center"
              onClick={(event) => event.stopPropagation()}
            >
              <button
                type="button"
                aria-label={`Close ${flower.name} image viewer`}
                onClick={closeViewer}
                className="neu-control neu-3d-button absolute top-2 right-2 z-10 inline-flex size-9 items-center justify-center rounded-full bg-card/90 text-foreground hover:bg-card"
              >
                <X aria-hidden="true" className="size-4" />
              </button>
              {!imageFailed ? (
                <Image
                  src={image}
                  alt={`${flower.name} flower enlarged`}
                  width={1200}
                  height={1200}
                  className="max-h-[calc(100vh-2rem)] w-auto max-w-[calc(100vw-2rem)] rounded-2xl object-contain shadow-2xl sm:max-h-[calc(100vh-4rem)] sm:max-w-[calc(100vw-4rem)]"
                  onError={() => setImageFailed(true)}
                />
              ) : (
                <Flower2
                  aria-hidden="true"
                  className="size-48 text-card sm:size-72"
                  strokeWidth={1}
                />
              )}
            </div>
          </div>,
          document.body
        )}
    </>
  )
}
