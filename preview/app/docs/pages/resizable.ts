import { ResizableDemo } from "../../demos/public/resizable/basic.tsx"
import { ResizableCollapsible } from "../../demos/public/resizable/collapsible.tsx"
import { inline } from "../../ui/inline.tsx"
import { defineDoc } from "../types.ts"

export default defineDoc({
  styles: "resizable/resizable.css",
  examples: [
    {
      title: "Basic",
      description: inline("Three panels with minimum sizes. The middle one takes what the others leave."),
      component: ResizableDemo,
      file: "resizable/basic.tsx",
    },
    {
      title: "Vertical and collapsible",
      description: inline("A `collapsible` panel folds to its `collapsedSize` when dragged past half its minimum, or with Enter on its handle. `onLayoutChange` reports the sizes."),
      component: ResizableCollapsible,
      file: "resizable/collapsible.tsx",
    },
  ],
  composition: `<Resizable>
  <ResizablePanel />
  <ResizableHandle />
  <ResizablePanel />
</Resizable>`,
  keyboard: [
    ["ArrowLeft ArrowRight", "Moves a horizontal layout's handle. With Shift, by a larger step."],
    ["ArrowUp ArrowDown", "Moves a vertical layout's handle. With Shift, by a larger step."],
    ["Home End", "Moves the handle as far as it goes either way."],
    ["Enter", "Collapses the panel before the handle, or expands it again, when it's `collapsible`."],
  ],
})
