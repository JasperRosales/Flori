import Link from "next/link"
import { Flower2 } from "lucide-react"

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-border/60 bg-background/80 backdrop-blur-md">
      <div className="mx-auto flex h-14 w-full max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link
          href="/"
          className="group inline-flex items-center gap-2 font-heading text-base font-bold tracking-tight"
        >
          <span className="flex size-8 items-center justify-center rounded-full bg-primary/10 text-primary transition-transform group-hover:scale-105">
            <Flower2 aria-hidden="true" className="size-4" />
          </span>
          Flori
          <span className="hidden text-xs font-normal text-muted-foreground sm:inline">
            — the language of flowers
          </span>
        </Link>
        <nav className="flex items-center gap-1 text-sm text-muted-foreground">
          <Link
            href="/"
            className="rounded-full px-3 py-1.5 transition-colors hover:bg-muted hover:text-foreground"
          >
            Garden
          </Link>
          <Link
            href="/language-of-numbers"
            className="rounded-full px-3 py-1.5 transition-colors hover:bg-muted hover:text-foreground"
          >
            Numbers
          </Link>
        </nav>
      </div>
    </header>
  )
}
