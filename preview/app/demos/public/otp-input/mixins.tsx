import { clientEntry, type Handle } from "remix/component"
import { otpInput } from "ui-sdk-remix/otp-input"

/** A slot's character as a dot, read from the nearest OTP input. */
function Dot(handle: Handle<{ index: number }>) {
  return () => (otpInput.read(handle).slotState("slot", { index: handle.props.index }).char ? "•" : "")
}

export const OTPInputMixins = clientEntry(import.meta.url, function OTPInputMixins(handle: Handle) {
  let status = ""

  return () => (
    <div>
      <p id="otp-input-mixins-label">Enter your 4-digit PIN.</p>
      <otpInput.Context name="pin" maxLength={4}>
        <div
          mix={[
            otpInput.root(),
            otpInput.onValueChange(() => {
              status = ""
              handle.update()
            }),
            otpInput.onValueCommit((event) => {
              status = `PIN of ${event.value.length} digits entered.`
              handle.update()
            }),
          ]}
        >
          <div mix={otpInput.group()}>
            {[0, 1, 2, 3].map((index) => (
              <div key={index} mix={otpInput.slot({ index })}>
                <Dot index={index} />
              </div>
            ))}
          </div>
          <input mix={otpInput.control()} aria-labelledby="otp-input-mixins-label" />
        </div>
      </otpInput.Context>
      <p role="status">{status}</p>
    </div>
  )
})
