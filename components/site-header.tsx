"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { Moon, Move3d, Sun } from "lucide-react"
import { useTheme } from "next-themes"

import { gardenStore, useGarden } from "@/lib/garden/store"
import { cn } from "@/lib/utils"

const navLink =
  "neu-control neu-3d-button neu-raised-soft rounded-lg px-2.5 py-1.5 text-xs transition-colors hover:bg-muted hover:text-foreground sm:px-3 sm:text-sm"

function FreeLookButton() {
  const freeLook = useGarden((s) => s.freeLook)
  return (
    <button
      type="button"
      aria-pressed={freeLook}
      onClick={() => gardenStore.set({ freeLook: !freeLook, hovered: null })}
      title="Look around the garden (F)"
      className={cn(
        navLink,
        "inline-flex items-center gap-1.5",
        freeLook && "border-primary bg-primary text-primary-foreground hover:bg-primary/90 hover:text-primary-foreground"
      )}
    >
      <Move3d aria-hidden="true" className="size-4" />
      <span className="hidden sm:inline">{freeLook ? "Exit free look" : "Free look"}</span>
      <span className="sr-only sm:hidden">{freeLook ? "Exit free look" : "Free look"}</span>
    </button>
  )
}

export function SiteHeader() {
  const { resolvedTheme, setTheme } = useTheme()
  const home = usePathname() === "/"

  return (
    <header
      className={cn(
        "top-0 z-40",
        home
          ? "garden-header pointer-events-none fixed inset-x-0"
          : "sticky border-b-0 bg-background/85 backdrop-blur-xl sm:border-b sm:border-border/70"
      )}
    >
      <div
        className={cn(
          "flex min-h-16 w-full flex-wrap items-center justify-between gap-2 px-4 py-2 sm:h-16 sm:flex-nowrap sm:px-6 sm:py-0",
          home ? "lg:px-10" : "mx-auto max-w-6xl"
        )}
      >
        <Link
          href="/"
          className="group pointer-events-auto inline-flex items-center gap-2 font-heading text-base font-bold tracking-tight"
        >
          Flori
          <span className="hidden text-xs font-normal text-muted-foreground sm:inline">
            — the language of flowers
          </span>
        </Link>
        <nav className="pointer-events-auto flex min-w-0 items-center gap-1 text-sm text-muted-foreground">
          {home ? (
            // Plain anchor, so the garden cuts the camera instead of jumping.
            // Narrow phones drop it (the hero has its own link) to keep one row.
            <a href="#garden" className={cn(navLink, "max-[419px]:hidden")}>
              Garden
            </a>
          ) : (
            <Link href="/#garden" className={navLink}>
              Garden
            </Link>
          )}
          <Link href="/language-of-numbers" className={navLink}>
            Numbers
          </Link>
          <Link href="/bouquet" className={navLink}>
            Bouquet
          </Link>
          {home && <FreeLookButton />}
          <button
            type="button"
            aria-label={home ? "Switch between day and night" : "Toggle light and dark mode"}
            title={home ? "Day or night (D)" : "Toggle light and dark mode (D)"}
            onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
            className="neu-control neu-3d-button neu-raised-soft inline-flex size-8 items-center justify-center rounded-lg transition-colors hover:bg-muted hover:text-foreground"
          >
            <Sun aria-hidden="true" className="size-4 dark:hidden" />
            <Moon aria-hidden="true" className="hidden size-4 dark:block" />
          </button>
        </nav>
      </div>
    </header>
  )
}
