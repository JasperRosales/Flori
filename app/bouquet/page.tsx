import type { Metadata } from "next"

import { BouquetMaker } from "@/components/bouquet/bouquet-maker"
import { cn } from "@/lib/utils"
import { pen, script, tagSerif, typewriter } from "./fonts"

export const metadata: Metadata = {
  title: "Make a bouquet — Flori",
  description:
    "Choose flowers for what they mean, wrap them, and write a letter to go with them. Save the bouquet as a picture to send or print.",
}

export default function BouquetPage() {
  return (
    <div className={cn(pen.variable, script.variable, typewriter.variable, tagSerif.variable)}>
      <BouquetMaker
        fonts={{
          heading: tagSerif.style.fontFamily,
          hands: {
            pen: pen.style.fontFamily,
            script: script.style.fontFamily,
            typewriter: typewriter.style.fontFamily,
          },
        }}
      />
    </div>
  )
}
