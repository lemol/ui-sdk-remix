import { clientEntry } from "remix/component"
import { OTPInput, OTPInputGroup, OTPInputSlot } from "ui-sdk-remix/otp-input"

export const OTPInputLetters = clientEntry(import.meta.url, function OTPInputLetters() {
  return () => (
    <div class="otp-demo">
      <p class="otp-prompt">Letters and digits, like the invite code A7K2Q.</p>
      <OTPInput class="otp" name="invite" aria-label="Invite code" maxLength={5} pattern="alphanumeric">
        <OTPInputGroup class="otp-group">
          {[0, 1, 2, 3, 4].map((index) => (
            <OTPInputSlot key={index} index={index} class="otp-slot">
              {(state) => state.char?.toUpperCase()}
            </OTPInputSlot>
          ))}
        </OTPInputGroup>
      </OTPInput>
    </div>
  )
})
