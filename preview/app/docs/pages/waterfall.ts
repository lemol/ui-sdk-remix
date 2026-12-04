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
        "A page load as a tree grid, its expanded spans controlled: the demo renders the rows `visibleWaterfallRows` gives for them, each part told its row's `value`, and a small reader renders the axis's ticks from `waterfall.read(handle)`. Each row's bar is placed by `--waterfall-start` and `--waterfall-size`, as percentages of the range; press a request's arrow, or focus its row and press Right, to expand it.",
      ),
      component: WaterfallDemo,
      file: "waterfall/basic.tsx",
    },
    {
      title: "Request trace, with selection",
      description:
        "A request trace with its expanded spans uncontrolled, from `defaultExpanded`: a reader renders the rows from `waterfall.read(handle).state.expanded`, each in a `waterfall.RowContext` that its header, bar and cell read. Click a span, or press Enter on it, and `waterfall.onValueChange()` shows it below.",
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
