import { TreeMixins } from "../../demos/public/tree/mixins.tsx"
import { TreeDemo } from "../../demos/public/tree/basic.tsx"
import { TreeCheckable } from "../../demos/public/tree/checkable.tsx"
import { defineDoc } from "../types.ts"

export default defineDoc({
  styles: "tree/tree.css",
  examples: [
    {
      title: "File explorer",
      description:
        "Each file is a `tree.ItemContext` around your own markup, with `branch` on folders, nesting through a `tree.group()` element. Pressing a folder's row expands it; `onAction` hears a press or Enter, apart from the selection.",
      component: TreeDemo,
      file: "tree/basic.tsx",
    },
    {
      title: "Checkboxes, from paths",
      description:
        "Given `paths`, the tree knows its folders, and `treeFromPaths` gives the same items to render. With `checkable`, each item's `tree.checkbox()` is a tri-state checkbox, apart from the selection.",
      component: TreeCheckable,
      file: "tree/checkable.tsx",
    },
    {
      title: "Docs outline, with change events",
      description:
        "Pages nested three deep. `tree.onValueChange` and `tree.onExpandedChange` listeners report the chosen page and the open sections.",
      component: TreeMixins,
      file: "tree/mixins.tsx",
    },
  ],
  composition: `<Tree>
  <TreeItem value="…">
    <TreeItemLabel>
      <TreeItemIndicator />
    </TreeItemLabel>
    <TreeGroup>
      <TreeItem value="…" />
    </TreeGroup>
  </TreeItem>
</Tree>`,
  keyboard: [
    ["ArrowDown ArrowUp", "Moves to the next or previous visible item."],
    ["ArrowRight", "Expands a branch, or moves to its first child."],
    ["ArrowLeft", "Collapses a branch, or moves to its parent."],
    ["Home End", "Moves to the first or last visible item."],
    ["Enter", "Selects the item and runs onAction."],
    ["Space", "Selects the item, or toggles its checkbox with checkable."],
    ["*", "Expands every sibling of the focused item."],
    ["A–Z", "Moves to the next item starting with the typed text."],
  ],
})
