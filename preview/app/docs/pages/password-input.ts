import { PasswordInputMixins } from "../../demos/public/password-input/mixins.tsx"
import { PasswordInputDemo } from "../../demos/public/password-input/basic.tsx"
import { PasswordInputRequirements } from "../../demos/public/password-input/requirements.tsx"
import { defineDoc } from "../types.ts"

export default defineDoc({
  examples: [
    {
      title: "Basic",
      description:
        "The toggle shows or hides the password without moving focus out of the field. While Caps Lock is on, the root marks data-capslock and its capsLock state is true, which shows the warning here.",
      component: PasswordInputDemo,
      file: "password-input/basic.tsx",
    },
    {
      title: "New password",
      description:
        "With autoComplete=\"new-password\", password managers offer to generate one. The value is controlled to check it against the rules as it's typed.",
      component: PasswordInputRequirements,
      file: "password-input/requirements.tsx",
    },
    {
      title: "The Remix way: mixins",
      description:
        "A root, input and toggle made by `passwordInput.root()`, `passwordInput.control()` and `passwordInput.toggle()`. `passwordInput.onVisibleChange()` relabels the toggle and the note under it.",
      component: PasswordInputMixins,
      file: "password-input/mixins.tsx",
    },
  ],
  composition: `<PasswordInput>
  <PasswordInputControl />
  <PasswordInputToggle />
</PasswordInput>`,
})
