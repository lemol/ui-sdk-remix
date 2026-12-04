import { SeparatorMixins } from "../../demos/public/separator/mixins.tsx"
import { SeparatorDemo } from "../../demos/public/separator/basic.tsx"
import { defineDoc } from "../types.ts"

export default defineDoc({
  examples: [
    { title: "Basic", component: SeparatorDemo, file: "separator/basic.tsx" },
    {
      title: "The Remix way: mixins",
      description:
        "Each line is its own `separator.Context` around an element you pick: an `<hr>` made `separator.root()` under the heading, and empty spans with `orientation=\"vertical\"` and `decorative` between the byline's details, so screen readers skip them.",
      component: SeparatorMixins,
      file: "separator/mixins.tsx",
    },
  ],
  composition: `<Separator orientation="horizontal" />`,
  notes: "A decorative separator is hidden from assistive technology; otherwise it has `role=\"separator\"` and its orientation.",
})
