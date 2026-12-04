import { clientEntry, type Handle } from "remix/component"
import { otpInput } from "ui-sdk-remix/otp-input"

/** A slot's character, read from the nearest OTP input. */
function Char(handle: Handle<{ index: number }>) {
  return () => otpInput.read(handle).slotState("slot", { index: handle.props.index }).char
}

function Slots(handle: Handle<{ from: number }>) {
  return () => (
    <div mix={otpInput.group()}>
      {[0, 1, 2].map((offset) => {
        const index = handle.props.from + offset
        return (
          <div key={index} mix={otpInput.slot({ index })}>
            <Char index={index} />
          </div>
        )
      })}
    </div>
  )
}

export const OTPInputDemo = clientEntry(import.meta.url, function OTPInputDemo(handle: Handle) {
  let status: "idle" | "checking" | "done" = "idle"

  return () => (
    <div>
      <p>Enter the 6-digit code we sent to your phone.</p>
      <otpInput.Context name="code" maxLength={6}>
        <div
          mix={[
            otpInput.root(),
            otpInput.onValueChange(() => {
              status = "idle"
              handle.update()
            }),
            otpInput.onValueCommit(() => {
              status = "checking"
              handle.update()
              setTimeout(() => {
                status = "done"
                handle.update()
              }, 600)
            }),
          ]}
        >
          <Slots from={0} />
          <div mix={otpInput.separator()} />
          <Slots from={3} />
          <input aria-label="Verification code" mix={otpInput.control()} />
        </div>
      </otpInput.Context>
      <p role="status">
        {status === "checking" ? "Checking the code…" : status === "done" ? "Verified." : ""}
      </p>
    </div>
  )
})
