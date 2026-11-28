import type { ReactNode } from "react"

import type { SectionId } from "@/lib/garden/shots"
import { cn } from "@/lib/utils"

/**
 * A page section filmed by its own camera in the garden. The section
 * lets pointer events fall through to the 3D scene; only the panel takes
 * them. Phones: scene on top, panel below. Desktop: panel left, scene right.
 */
export function ShotSection({
  id,
  children,
  wide,
  panelClassName,
}: {
  id: SectionId
  children: ReactNode
  /** Wider panel, for the garden grid. */
  wide?: boolean
  panelClassName?: string
}) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className="pointer-events-none relative flex min-h-svh scroll-mt-0 flex-col justify-end px-4 pt-[46svh] pb-24 sm:px-6 lg:justify-center lg:px-10 lg:pt-24 lg:pb-28 2xl:px-20"
    >
      <div
        className={cn(
          "garden-panel pointer-events-auto w-full p-5 sm:p-7 md:max-w-xl lg:max-w-[27rem] xl:max-w-[34rem]",
          wide && "md:max-w-2xl lg:max-w-[30rem] xl:max-w-[40rem]",
          panelClassName
        )}
      >
        {children}
      </div>
    </section>
  )
}
