import { PasswordInputDemo } from "../../demos/public/password-input/basic.tsx"
import { PasswordInputRequirements } from "../../demos/public/password-input/requirements.tsx"
import { defineDoc } from "../types.ts"

export default defineDoc({
  styles: "password-input/password-input.css",
  examples: [
    {
      title: "Basic",
      description:
        "The toggle shows or hides the password without moving focus out of the field. The root marks data-capslock while Caps Lock is on, which shows the warning here.",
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
  ],
  composition: `<PasswordInput>
  <PasswordInputControl />
  <PasswordInputToggle />
</PasswordInput>`,
})
