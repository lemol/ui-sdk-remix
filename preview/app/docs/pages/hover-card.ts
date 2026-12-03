import { HoverCardDemo } from "../../demos/public/hover-card/basic.tsx"
import { defineDoc } from "../types.ts"

export default defineDoc({
  styles: "hover-card/hover-card.css",
  examples: [
    {
      title: "Basic",
      description: "Hover or focus the link to preview the profile. The link still navigates when pressed.",
      component: HoverCardDemo,
      file: "hover-card/basic.tsx",
    },
  ],
  composition: `<HoverCard>
  <HoverCardTrigger href="…" />
  <HoverCardContent>
    <HoverCardArrow />
  </HoverCardContent>
</HoverCard>`,
  keyboard: [
    ["Tab", "Focusing the link opens the card after its delay."],
    ["Escape", "Closes the card."],
  ],
})
