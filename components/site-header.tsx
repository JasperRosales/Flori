import Link from "next/link"

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-background/85 backdrop-blur-xl">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link
          href="/"
          className="group inline-flex items-center gap-2 font-heading text-base font-bold tracking-tight"
        >
          Flori
          <span className="hidden text-xs font-normal text-muted-foreground sm:inline">
            — the language of flowers
          </span>
        </Link>
        <nav className="flex items-center gap-1 text-sm text-muted-foreground">
          <Link
            href="/"
            className="neu-control rounded-lg px-3 py-1.5 transition-colors hover:bg-muted hover:text-foreground"
          >
            Garden
          </Link>
          <Link
            href="/language-of-numbers"
            className="neu-control rounded-lg px-3 py-1.5 transition-colors hover:bg-muted hover:text-foreground"
          >
            Numbers
          </Link>
        </nav>
      </div>
    </header>
  )
}
