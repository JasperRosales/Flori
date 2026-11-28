import { GardenStage } from "@/components/garden/garden-stage"
import {
  GardenFooter,
  GardenSection,
  Hero,
  NumbersSection,
} from "@/components/garden/home-sections"

/**
 * The home page is a walk through a 3D garden. Every section has its own
 * camera (lib/garden/shots.ts), and each flower bed has one too: picking
 * a bed in the search, clicking it in the scene, the camera buttons and
 * the number keys all cut between them.
 */
export default function Page() {
  return (
    <div className="relative isolate min-h-svh overflow-x-clip">
      <GardenStage />
      {/* Click-through, so the beds behind can be hovered and clicked;
          panels and the footer opt back in. */}
      <div id="garden-content" className="pointer-events-none relative z-10">
        <main>
          <Hero />
          <GardenSection />
          <NumbersSection />
        </main>
        <GardenFooter />
      </div>
    </div>
  )
}
