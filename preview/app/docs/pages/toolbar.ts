import { ToolbarMixins } from "../../demos/public/toolbar/mixins.tsx"
import { ToolbarDemo } from "../../demos/public/toolbar/basic.tsx"
import { defineDoc } from "../types.ts"

export default defineDoc({
  examples: [
    {
      title: "Formatting",
      description:
        "Toggles, a toggle group, an input, a link and a button behind one Tab stop. Toggles and toggle groups inside a Toolbar join its arrow-key navigation instead of keeping their own.",
      component: ToolbarDemo,
      file: "toolbar/basic.tsx",
    },
    {
      title: "The Remix way: mixins",
      description:
        "Plain buttons, an input and a link made one tab stop by `toolbar.root()` and `toolbar.button()`, `toolbar.input()` and `toolbar.link()`. A `toolbar.GroupContext` disables the selection's actions until something is selected: they keep focus, with `aria-disabled`.",
      component: ToolbarMixins,
      file: "toolbar/mixins.tsx",
    },
  ],
  composition: `<Toolbar>
  <ToolbarGroup>
    <ToolbarButton />
    <Toggle />
  </ToolbarGroup>
  <ToolbarSeparator />
  <ToolbarInput />
  <ToolbarLink />
</Toolbar>`,
  keyboard: [
    ["Tab", "Moves into the toolbar, to the control last focused, and out again."],
    ["ArrowRight ArrowLeft", "Moves between controls. In an input, moves the caret until it reaches an end."],
    ["Home End", "Moves to the first or last control."],
  ],
})
