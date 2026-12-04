import { clientEntry, type Handle } from "remix/component"
import { otpInput } from "ui-sdk-remix/otp-input"

/** A slot's character in capitals, read from the nearest OTP input. */
function Char(handle: Handle<{ index: number }>) {
  return () => otpInput.read(handle).slotState("slot", { index: handle.props.index }).char?.toUpperCase()
}

export const OTPInputLetters = clientEntry(import.meta.url, function OTPInputLetters() {
  return () => (
    <div>
      <p>Letters and digits, like the invite code A7K2Q.</p>
      <otpInput.Context name="invite" maxLength={5} pattern="alphanumeric">
        <div mix={otpInput.root()}>
          <div mix={otpInput.group()}>
            {[0, 1, 2, 3, 4].map((index) => (
              <div key={index} mix={otpInput.slot({ index })}>
                <Char index={index} />
              </div>
            ))}
          </div>
          <input aria-label="Invite code" mix={otpInput.control()} />
        </div>
      </otpInput.Context>
    </div>
  )
})
