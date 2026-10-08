"use client"

import Link from "next/link"
import { Moon, Sun } from "lucide-react"
import { useTheme } from "next-themes"

export function SiteHeader() {
  const { resolvedTheme, setTheme } = useTheme()

  return (
    <header className="sticky top-0 z-40 border-b-0 bg-background/85 backdrop-blur-xl sm:border-b sm:border-border/70">
      <div className="mx-auto flex min-h-16 w-full max-w-6xl flex-wrap items-center justify-between gap-2 px-4 py-2 sm:h-16 sm:flex-nowrap sm:px-6 sm:py-0">
        <Link
          href="/"
          className="group inline-flex items-center gap-2 font-heading text-base font-bold tracking-tight"
        >
          Flori
          <span className="hidden text-xs font-normal text-muted-foreground sm:inline">
            — the language of flowers
          </span>
        </Link>
        <nav className="flex min-w-0 items-center gap-1 text-sm text-muted-foreground">
          <Link
            href="/"
            className="neu-control neu-3d-button neu-raised-soft rounded-lg px-2.5 py-1.5 text-xs transition-colors hover:bg-muted hover:text-foreground sm:px-3 sm:text-sm"
          >
            Garden
          </Link>
          <Link
            href="/language-of-numbers"
            className="neu-control neu-3d-button neu-raised-soft rounded-lg px-2.5 py-1.5 text-xs transition-colors hover:bg-muted hover:text-foreground sm:px-3 sm:text-sm"
          >
            Numbers
          </Link>
          <button
            type="button"
            aria-label="Toggle light and dark mode"
            title="Toggle light and dark mode"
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
