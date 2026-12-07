import { Caveat, Homemade_Apple, Noto_Serif, Special_Elite } from "next/font/google"

/**
 * Faces the bouquet picture is drawn with. The canvas needs the real
 * family names, so these load only on the bouquet page and pass their
 * `style.fontFamily` down.
 */

export const pen = Caveat({ subsets: ["latin"], weight: "500", variable: "--font-pen" })

export const script = Homemade_Apple({ subsets: ["latin"], weight: "400", variable: "--font-script" })

export const typewriter = Special_Elite({ subsets: ["latin"], weight: "400", variable: "--font-typewriter" })

/** The tag's serif, with the italic the heading font doesn't load. */
export const tagSerif = Noto_Serif({
  subsets: ["latin"],
  weight: ["400", "600"],
  style: ["normal", "italic"],
  variable: "--font-tag",
})
