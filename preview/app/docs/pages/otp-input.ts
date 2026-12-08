import { OTPInputMixins } from "../../demos/public/otp-input/mixins.tsx"
import { OTPInputDemo } from "../../demos/public/otp-input/basic.tsx"
import { OTPInputLetters } from "../../demos/public/otp-input/letters.tsx"
import { NativeOTPInputDemo } from "../../demos/public/otp-input/native.tsx"
import { defineDoc } from "../types.ts"

export default defineDoc({
  examples: [
    {
      title: "Basic",
      description: "Type or paste a code into the native input made by `otpInput.control()`, laid over the slots. Each slot shows its character through a reader, `otpInput.read(handle).slotState(\"slot\", { index })`. `otpInput.onValueCommit()` fires once every slot is filled, here to verify it.",
      component: OTPInputDemo,
      file: "otp-input/basic.tsx",
    },
    {
      title: "Letters and digits",
      description: "`pattern` takes `\"digits\"`, `\"letters\"`, `\"alphanumeric\"` or a regular expression. The slot's reader shows the character in capitals.",
      component: OTPInputLetters,
      file: "otp-input/letters.tsx",
    },
    {
      title: "Masked PIN",
      description:
        "The slots' reader shows a dot for each typed digit instead of the digit, and `otpInput.onValueCommit()` hears the full PIN.",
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
  notes: "Write the native input yourself, `<input mix={otpInput.control()} />`, inside the root after the slots: core lays it over them. Name it there, with `aria-label` or `aria-labelledby`.",
  native: {
    examples: [
      {
        title: "Basic",
        description:
          "One `<input autocomplete=\"one-time-code\">` over six boxes. The browser types, pastes and fills the code from a text message; the page draws each character in its box, from the value `otpInput.onValueChange()` gives it.",
        component: NativeOTPInputDemo,
        file: "otp-input/native.tsx",
      },
    ],
    styles: "otp-input/native.css",
    composition: `<OTPInput />`,
    notes: "One part only: there are no Slot, Group or Separator parts, so boxes like these are elements of the page. Until the page hydrates, what's typed is in the input but not in the boxes.",
  },
})
