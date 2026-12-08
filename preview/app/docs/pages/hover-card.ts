import { HoverCardMixins } from "../../demos/public/hover-card/mixins.tsx"
import { HoverCardDemo } from "../../demos/public/hover-card/basic.tsx"
import { NativeHoverCardDemo } from "../../demos/public/hover-card/native.tsx"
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
      title: "Link previews",
      description:
        "Two hover cards on plain links, with `delay` and `closeDelay` on `hoverCard.Context`. `hoverCard.onOpenChange()` on each link records which ones were previewed.",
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
  native: {
    examples: [
      {
        title: "Basic",
        description:
          "An element with `popover=\"hint\"` that a link names through `interestfor`: the browser shows the card when the pointer rests on the link or the keyboard reaches it, and keeps it while the pointer is on the card.",
        component: NativeHoverCardDemo,
        file: "hover-card/native.tsx",
      },
    ],
    styles: "hover-card/native.css",
    composition: `<HoverCard>
  <HoverCardTrigger />
  <HoverCardContent />
</HoverCard>`,
    notes: "There's no Arrow part. Where the browser has no `interestfor`, the parts show the card themselves, on hover and on focus.",
  },
})
