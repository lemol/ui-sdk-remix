import { OTPInputMixins } from "../../demos/public/otp-input/mixins.tsx"
import { OTPInputDemo } from "../../demos/public/otp-input/basic.tsx"
import { OTPInputLetters } from "../../demos/public/otp-input/letters.tsx"
import { defineDoc } from "../types.ts"

export default defineDoc({
  examples: [
    {
      title: "Basic",
      description: "Type or paste a code. onValueCommit runs once every slot is filled, here to verify it.",
      component: OTPInputDemo,
      file: "otp-input/basic.tsx",
    },
    {
      title: "Letters and digits",
      description: "pattern takes \"digits\", \"letters\", \"alphanumeric\" or a regular expression. A slot's children are a function of its state, here to show capitals.",
      component: OTPInputLetters,
      file: "otp-input/letters.tsx",
    },
    {
      title: "The Remix way: mixins",
      description:
        "A PIN whose slots, made by `otpInput.slot({ index })`, show a dot read through `otpInput.read()`, over the native input made by `otpInput.control()`. `otpInput.onValueCommit()` hears the full code.",
      component: OTPInputMixins,
      file: "otp-input/mixins.tsx",
    },
  ],
  composition: `<OTPInput maxLength={6}>
  <OTPInputGroup>
    <OTPInputSlot index={0} />
    <OTPInputSlot index={1} />
    <OTPInputSlot index={2} />
  </OTPInputGroup>
  <OTPInputSeparator />
  <OTPInputGroup>
    <OTPInputSlot index={3} />
    <OTPInputSlot index={4} />
    <OTPInputSlot index={5} />
  </OTPInputGroup>
</OTPInput>`,
  keyboard: [
    ["ArrowLeft ArrowRight", "Moves between characters."],
    ["Backspace", "Deletes the character before the caret."],
    ["Delete", "Deletes the character after it."],
    ["Home End", "Moves to the first or last character."],
  ],
  notes: "`OTPInput` renders its native input itself, after its children, laid over the slots. It passes `aria-label`, `aria-labelledby`, `aria-describedby` and `id` to that input, as React's does.",
})
