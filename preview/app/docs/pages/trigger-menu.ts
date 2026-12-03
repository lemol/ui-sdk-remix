import { TriggerMenuDemo } from "../../demos/public/trigger-menu/basic.tsx"
import { defineDoc } from "../types.ts"

export default defineDoc({
  styles: "trigger-menu/trigger-menu.css",
  examples: [
    {
      title: "Mentions and commands",
      description: "Type @ to mention someone, or / for a command, then keep typing to filter.",
      component: TriggerMenuDemo,
      file: "trigger-menu/basic.tsx",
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
