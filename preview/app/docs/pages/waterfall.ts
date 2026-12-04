import { WaterfallMixins } from "../../demos/public/waterfall/mixins.tsx"
import { WaterfallDemo } from "../../demos/public/waterfall/basic.tsx"
import { inline } from "../../ui/inline.tsx"
import { defineDoc } from "../types.ts"

export default defineDoc({
  styles: "waterfall/waterfall.css",
  examples: [
    {
      title: "Basic",
      description: inline(
        "A page load as a tree grid. Each row's bar is placed by `--waterfall-start` and `--waterfall-size`, as percentages of the range; press a request's arrow, or focus its row and press Right, to expand it. Without children, `Waterfall` renders a row per item for you.",
      ),
      component: WaterfallDemo,
      file: "waterfall/basic.tsx",
    },
    {
      title: "The Remix way: mixins",
      description:
        "A request trace built from mixins: small readers render the ticks from `waterfall.read()`'s axis state and the rows from its `expanded` spans with `visibleWaterfallRows`, each row in a `waterfall.RowContext` that its header, bar and cell read. `waterfall.onValueChange()` shows the selected span below.",
      component: WaterfallMixins,
      file: "waterfall/mixins.tsx",
    },
  ],
  composition: `<Waterfall items={…}>
  <WaterfallHeaderRow>
    <WaterfallColumnHeader />
    <WaterfallColumnHeader>
      <WaterfallAxis />
      <WaterfallMark time={…} />
    </WaterfallColumnHeader>
  </WaterfallHeaderRow>
  <WaterfallRow value="…">
    <WaterfallRowHeader>
      <WaterfallIndicator />
    </WaterfallRowHeader>
    <WaterfallBar />
    <WaterfallCell />
  </WaterfallRow>
</Waterfall>`,
  keyboard: [
    ["ArrowDown ArrowUp", "Moves to the next or previous row. PageDown and PageUp move a page."],
    ["ArrowRight", "On a row, expands it if it has children; otherwise moves into its cells, one by one."],
    ["ArrowLeft", "Moves back through the cells to the row, then collapses it, then moves to its parent."],
    ["Home End", "Moves to the first or last row; in a row's cells, to its first or last cell."],
    ["Enter Space", "Selects the row."],
    ["a–z", "Moves to the next row whose label starts with what's typed."],
  ],
})
