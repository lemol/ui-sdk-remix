import { TriggerMenuMixins } from "../../demos/public/trigger-menu/mixins.tsx"
import { TriggerMenuDemo } from "../../demos/public/trigger-menu/basic.tsx"
import { defineDoc } from "../types.ts"

export default defineDoc({
  examples: [
    {
      title: "Mentions and commands",
      description: "Type @ to mention someone, or / for a command, then keep typing to filter.",
      component: TriggerMenuDemo,
      file: "trigger-menu/basic.tsx",
    },
    {
      title: "The Remix way: mixins",
      description:
        "Two triggers without data: a reader reads the open trigger with `triggerMenu.read()` and writes its items, each in a `triggerMenu.ItemContext`. `triggerMenu.onQueryChange` follows the text typed after the trigger, and `onSelect` hears the pick.",
      component: TriggerMenuMixins,
      file: "trigger-menu/mixins.tsx",
    },
  ],
  composition: `<TriggerMenu triggers={[{ char: "@", items }]}>
  <TriggerMenuInput />
  <TriggerMenuContent>
    <TriggerMenuList>
      <TriggerMenuItem />
    </TriggerMenuList>
    <TriggerMenuEmpty />
  </TriggerMenuContent>
</TriggerMenu>`,
  keyboard: [
    ["@ /", "Opens the menu at the caret."],
    ["ArrowDown ArrowUp", "Highlights the next or previous suggestion."],
    ["Enter Tab", "Inserts the highlighted suggestion."],
    ["Escape", "Closes the menu and keeps the text."],
  ],
})
