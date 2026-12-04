import { clientEntry, type Handle } from "remix/component"
import { OTPInput, OTPInputGroup, OTPInputSeparator, OTPInputSlot } from "ui-sdk-remix/otp-input"

export const OTPInputDemo = clientEntry(import.meta.url, function OTPInputDemo(handle: Handle) {
  let status: "idle" | "checking" | "done" = "idle"

  return () => (
    <div>
      <p>Enter the 6-digit code we sent to your phone.</p>
      <OTPInput
        name="code"
        aria-label="Verification code"
        maxLength={6}
        onValueChange={() => {
          status = "idle"
          handle.update()
        }}
        onValueCommit={() => {
          status = "checking"
          handle.update()
          setTimeout(() => {
            status = "done"
            handle.update()
          }, 600)
        }}
      >
        <OTPInputGroup>
          {[0, 1, 2].map((index) => (
            <OTPInputSlot key={index} index={index} />
          ))}
        </OTPInputGroup>
        <OTPInputSeparator />
        <OTPInputGroup>
          {[3, 4, 5].map((index) => (
            <OTPInputSlot key={index} index={index} />
          ))}
        </OTPInputGroup>
      </OTPInput>
      <p role="status">
        {status === "checking" ? "Checking the code…" : status === "done" ? "Verified." : ""}
      </p>
    </div>
  )
})
