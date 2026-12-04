import { TokenInputMixins } from "../../demos/public/token-input/mixins.tsx"
import { TokenInputDemo } from "../../demos/public/token-input/basic.tsx"
import { defineDoc } from "../types.ts"

export default defineDoc({
  examples: [
    {
      title: "Message composer",
      description:
        "Text with people and channels inside it as tokens. A TriggerMenu inside the TokenInput opens at the caret on @ or #, and inserts the chosen item as a token.",
      component: TokenInputDemo,
      file: "token-input/basic.tsx",
    },
    {
      title: "The Remix way: mixins",
      description:
        "An email template with your own editor element and buttons. Each button inserts a variable token through the `controller` given to `tokenInput.Context`, and `tokenInput.onValueChange` shows the text `tokenInput.formInput()` submits.",
      component: TokenInputMixins,
      file: "token-input/mixins.tsx",
    },
  ],
  composition: `<TokenInput renderToken={(token) => (
  <TokenInputToken>
    <TokenInputTokenRemove />
  </TokenInputToken>
)}>
  <TokenInputEditor />
  <TriggerMenu triggers={…} />
</TokenInput>`,
  keyboard: [
    ["Enter", "Submits, unless a trigger menu is open; Shift+Enter starts a new line."],
    ["Backspace Delete", "Removes the token next to the caret."],
    ["ArrowLeft ArrowRight", "Moves the caret past a token in one step."],
    ["Mod+Z Mod+Shift+Z", "Undoes and redoes."],
  ],
  notes: [
    "React's TokenInput renders each token through a portal into the editor. Remix has no portals, so renderToken here renders each token in a Remix root of its own inside the editor's token host, passing the surrounding context through; its parts still find their TokenInput.",
  ],
})
