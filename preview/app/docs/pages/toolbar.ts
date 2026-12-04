import { ToolbarMixins } from "../../demos/public/toolbar/mixins.tsx"
import { ToolbarDemo } from "../../demos/public/toolbar/basic.tsx"
import { defineDoc } from "../types.ts"

export default defineDoc({
  examples: [
    {
      title: "Formatting",
      description:
        "Toggles, a toggle group, an input, a link and a button behind one Tab stop. The input, link, button, group and separators are `toolbar.input()`, `toolbar.link()`, `toolbar.button()`, `toolbar.group()` and `toolbar.separator()`. Toggles and the toggle group join the toolbar's arrow keys instead of keeping their own: small reader components pass `toolbarScope(handle)` as the `toolbar` option of their `toggle.Context` and `toggleGroup.Context`, and a toggle in the group passes the group's api as `group` too.",
      component: ToolbarDemo,
      file: "toolbar/basic.tsx",
    },
    {
      title: "Message actions",
      description:
        "A toolbar made by `toolbar.root()` only. A `toolbar.GroupContext` disables the selection's actions until something is selected: they keep focus, with `aria-disabled`.",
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
