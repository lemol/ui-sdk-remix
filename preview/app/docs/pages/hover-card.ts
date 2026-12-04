import { HoverCardMixins } from "../../demos/public/hover-card/mixins.tsx"
import { HoverCardDemo } from "../../demos/public/hover-card/basic.tsx"
import { defineDoc } from "../types.ts"

export default defineDoc({
  examples: [
    {
      title: "Basic",
      description: "Hover or focus the link to preview the profile. The link still navigates when pressed.",
      component: HoverCardDemo,
      file: "hover-card/basic.tsx",
    },
    {
      title: "The Remix way: mixins",
      description:
        "Two hover cards whose `hoverCard.trigger()` is a plain link, with `delay` and `closeDelay` on `hoverCard.Context`. `hoverCard.onOpenChange()` on each link records which ones were previewed.",
      component: HoverCardMixins,
      file: "hover-card/mixins.tsx",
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
