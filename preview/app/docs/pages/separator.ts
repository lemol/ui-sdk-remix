import { SeparatorDemo } from "../../demos/public/separator/basic.tsx"
import { defineDoc } from "../types.ts"

export default defineDoc({
  styles: "separator/separator.css",
  examples: [{ title: "Basic", component: SeparatorDemo, file: "separator/basic.tsx" }],
  composition: `<Separator orientation="horizontal" />`,
  notes: "A decorative separator is hidden from assistive technology; otherwise it has `role=\"separator\"` and its orientation.",
})
