import { AvatarDemo } from "../../demos/public/avatar/basic.tsx"
import { AvatarGroup } from "../../demos/public/avatar/group.tsx"
import { inline } from "../../ui/inline.tsx"
import { defineDoc } from "../types.ts"

export default defineDoc({
  styles: "avatar/avatar.css",
  examples: [
    {
      title: "Basic",
      description: inline("The first image loads. The second can't be decoded, and the third has none, so their fallbacks show."),
      component: AvatarDemo,
      file: "avatar/basic.tsx",
    },
    {
      title: "Group",
      description: inline("Fallbacks alone make initials avatars, stacked here into a group."),
      component: AvatarGroup,
      file: "avatar/group.tsx",
    },
  ],
  composition: `<Avatar>
  <AvatarImage src="…" alt="…" />
  <AvatarFallback>AL</AvatarFallback>
</Avatar>`,
})
