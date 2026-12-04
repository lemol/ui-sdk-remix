import { ResizableMixins } from "../../demos/public/resizable/mixins.tsx"
import { ResizableDemo } from "../../demos/public/resizable/basic.tsx"
import { ResizableCollapsible } from "../../demos/public/resizable/collapsible.tsx"
import { inline } from "../../ui/inline.tsx"
import { defineDoc } from "../types.ts"

export default defineDoc({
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
    {
      title: "The Remix way: mixins",
      description:
        "A mail layout whose folders panel, `resizable.panel({ id, collapsible: true })`, folds away from its handle or from a button that calls a controller passed to `resizable.Context`. The button reads the panel's `collapsed` with `resizable.read()`, and `resizable.onLayoutCommit()` reports the layout once a drag, a key press or a fold ends.",
      component: ResizableMixins,
      file: "resizable/mixins.tsx",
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
