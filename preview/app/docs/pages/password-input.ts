import { PasswordInputMixins } from "../../demos/public/password-input/mixins.tsx"
import { PasswordInputDemo } from "../../demos/public/password-input/basic.tsx"
import { PasswordInputRequirements } from "../../demos/public/password-input/requirements.tsx"
import { defineDoc } from "../types.ts"

export default defineDoc({
  examples: [
    {
      title: "Basic",
      description:
        "The button made by `passwordInput.toggle()` shows or hides the password without moving focus out of the field. While Caps Lock is on, the root marks `data-capslock`, and a reader shows the warning from `passwordInput.read(handle).state.capsLock`. The control is the field's too, `field.control()` before `passwordInput.control()`, with `controlId` on the Context naming it for the toggle.",
      component: PasswordInputDemo,
      file: "password-input/basic.tsx",
    },
    {
      title: "New password",
      description:
        "With `autoComplete=\"new-password\"`, password managers offer to generate one. The value is controlled, `value` on the Context and the input, and `passwordInput.onValueChange()` checks it against the rules as it's typed.",
      component: PasswordInputRequirements,
      file: "password-input/requirements.tsx",
    },
    {
      title: "Network key",
      description:
        "Outside a field, a plain label names the control. `passwordInput.onVisibleChange()` relabels the toggle and the note under it as the key is shown or hidden.",
      component: PasswordInputMixins,
      file: "password-input/mixins.tsx",
    },
  ],
  composition: `<PasswordInput>
  <PasswordInputControl />
  <PasswordInputToggle />
</PasswordInput>`,
})
