import { ToolbarDemo } from "../../demos/public/toolbar/basic.tsx"
import { defineDoc } from "../types.ts"

export default defineDoc({
  styles: "toolbar/toolbar.css",
  examples: [
    {
      title: "Formatting",
      description:
        "Toggles, a toggle group, an input, a link and a button behind one Tab stop. Toggles and toggle groups inside a Toolbar join its arrow-key navigation instead of keeping their own.",
      component: ToolbarDemo,
      file: "toolbar/basic.tsx",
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
