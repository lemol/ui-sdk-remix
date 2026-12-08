import { clientEntry, type Handle } from "remix/component"
import { otpInput } from "ui-sdk-remix/otp-input/native"

const length = 6

/** Three boxes, each showing one character of the code. */
function Boxes(handle: Handle<{ code: string; from: number }>) {
  return () => {
    const { code, from } = handle.props
    // The box the next character goes in, or the last one when the code is whole.
    const active = Math.min(code.length, length - 1)
    return (
      <div class="otp-group" aria-hidden="true">
        {[0, 1, 2].map((offset) => (
          <div key={offset} class="otp-box" data-active={from + offset === active ? "" : undefined}>
            {code[from + offset]}
          </div>
        ))}
      </div>
    )
  }
}

export const NativeOTPInputDemo = clientEntry(import.meta.url, function NativeOTPInputDemo(handle: Handle) {
  let code = ""
  let status: "idle" | "checking" | "done" = "idle"

  return () => (
    <div>
      <p>Enter the 6-digit code we sent to your phone.</p>
      <div class="otp-field">
        <Boxes code={code} from={0} />
        <div class="otp-separator" aria-hidden="true" />
        <Boxes code={code} from={3} />
        <otpInput.Context value={code}>
          {/* One real input over the boxes: the browser fills it from a text message, pastes into it and submits it. */}
          <input
            aria-label="Verification code"
            name="code"
            maxLength={length}
            pattern={`[0-9]{${length}}`}
            required
            mix={[
              otpInput.root(),
              otpInput.onValueChange((event) => {
                // Controlled, so the input keeps only the digits.
                code = event.value.replace(/\D/g, "")
                status = code.length === length ? "checking" : "idle"
                handle.update()
                if (status === "checking") {
                  setTimeout(() => {
                    status = "done"
                    handle.update()
                  }, 600)
                }
              }),
            ]}
          />
        </otpInput.Context>
      </div>
      <p role="status">{status === "checking" ? "Checking the code…" : status === "done" ? "Verified." : ""}</p>
    </div>
  )
})
