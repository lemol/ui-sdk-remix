import { clientEntry, type Handle } from "remix/component"
import { passwordInput } from "ui-sdk-remix/password-input"

export const PasswordInputMixins = clientEntry(import.meta.url, function PasswordInputMixins(handle: Handle) {
  let visible = false

  return () => (
    <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem", width: "min(100%, 20rem)" }}>
      <label for="password-input-mixins-wifi">Network key</label>
      <passwordInput.Context name="wifi-key" autoComplete="off">
        <div
          mix={[
            passwordInput.root(),
            passwordInput.onVisibleChange((event) => {
              visible = event.value
              handle.update()
            }),
          ]}
        >
          <input id="password-input-mixins-wifi" defaultValue="tangerine-otter-42" mix={passwordInput.control()} />
          <button mix={passwordInput.toggle()} aria-label={visible ? "Hide network key" : "Show network key"} />
        </div>
      </passwordInput.Context>
      <p style={{ margin: 0 }}>
        <small>{visible ? "Shown: anyone nearby can read it." : "Hidden."}</small>
      </p>
    </div>
  )
})
