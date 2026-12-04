import { AvatarMixins } from "../../demos/public/avatar/mixins.tsx"
import { AvatarDemo } from "../../demos/public/avatar/basic.tsx"
import { AvatarGroup } from "../../demos/public/avatar/group.tsx"
import { inline } from "../../ui/inline.tsx"
import { defineDoc } from "../types.ts"

export default defineDoc({
  examples: [
    {
      title: "Basic",
      description: inline("Each avatar is an `avatar.Context` around elements mixed with `avatar.root()`, `avatar.image()` and `avatar.fallback()`. The first image loads. The second can't be decoded, and the third has none, so their fallbacks show."),
      component: AvatarDemo,
      file: "avatar/basic.tsx",
    },
    {
      title: "Group",
      description: inline("`avatar.fallback()` alone makes initials avatars, set side by side here in a group."),
      component: AvatarGroup,
      file: "avatar/group.tsx",
    },
    {
      title: "Swapping the picture",
      description:
        "Swapping the image's `src` starts it over: `avatar.onLoadingStatusChange` reports each change with its reason, and a reader made with `avatar.read()` shows the status.",
      component: AvatarMixins,
      file: "avatar/mixins.tsx",
    },
  ],
  composition: `<Avatar>
  <AvatarImage src="…" alt="…" />
  <AvatarFallback>AL</AvatarFallback>
</Avatar>`,
})
