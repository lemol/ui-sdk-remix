import { SeparatorMixins } from "../../demos/public/separator/mixins.tsx"
import { SeparatorDemo } from "../../demos/public/separator/basic.tsx"
import { defineDoc } from "../types.ts"

export default defineDoc({
  examples: [
    {
      title: "Basic",
      description:
        "Each line is a `separator.Context` around an element made `separator.root()`: one across, under the heading, and one with `orientation=\"vertical\"` between each pair of links.",
      component: SeparatorDemo,
      file: "separator/basic.tsx",
    },
    {
      title: "Decorative byline",
      description:
        "Any element can be the line: an `<hr>` made `separator.root()` under the heading, and empty spans between the byline's details. Those are `decorative`, so screen readers skip them.",
      component: SeparatorMixins,
      file: "separator/mixins.tsx",
    },
  ],
  composition: `<Separator orientation="horizontal" />`,
  notes: "A decorative separator is hidden from assistive technology; otherwise it has `role=\"separator\"` and its orientation.",
})
