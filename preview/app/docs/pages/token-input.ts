import { TokenInputMixins } from "../../demos/public/token-input/mixins.tsx"
import { TokenInputDemo } from "../../demos/public/token-input/basic.tsx"
import { defineDoc } from "../types.ts"

export default defineDoc({
  examples: [
    {
      title: "Message composer",
      description:
        "Text with people and channels inside it as tokens. A `triggerMenu.Context` given the token input's `editor`, read with `tokenInput.read()`, opens at the caret on @ or #, and inserts the chosen item as a token. The root stays the `TokenInput` component, for `renderToken`, with a `tokenInput.editor()` element inside.",
      component: TokenInputDemo,
      file: "token-input/basic.tsx",
    },
    {
      title: "Email template, with variables",
      description:
        "Buttons insert variable tokens through the `controller` given to `tokenInput.Context`. Without `renderToken`, core writes each token as text in its host, which the demo styles as a chip. A `tokenInput.onValueChange` listener shows the text `tokenInput.formInput()` submits.",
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
