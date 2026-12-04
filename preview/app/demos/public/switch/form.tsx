import { clientEntry, on, type Handle } from "remix/component"
import { button } from "ui-sdk-remix/button"
import { switchControl } from "ui-sdk-remix/switch"

const row = { display: "flex", alignItems: "center", justifyContent: "space-between", gap: "1rem" } as const

const settings = [
  { name: "newsletter", label: "Email me product news" },
  { name: "digest", label: "Weekly digest", value: "weekly", checked: true },
]

export const SwitchForm = clientEntry(import.meta.url, function SwitchForm(handle: Handle) {
  let submitted = ""
  return () => (
    <form
      style={{ display: "flex", flexDirection: "column", gap: "1rem", width: "min(100%, 20rem)" }}
      mix={on("submit", (event) => {
        event.preventDefault()
        submitted = new URLSearchParams(new FormData(event.currentTarget) as never).toString() || "(nothing)"
        handle.update()
      })}
    >
      {settings.map((setting) => (
        <switchControl.Context key={setting.name} name={setting.name} value={setting.value} defaultChecked={setting.checked}>
          <div style={row}>
            <label for={setting.name}>{setting.label}</label>
            <button id={setting.name} mix={switchControl.root()}>
              <span mix={switchControl.thumb()} />
            </button>
            {/* The native checkbox the form submits: `name=on`, or `name=value` with a value. */}
            <input mix={switchControl.input()} />
          </div>
        </switchControl.Context>
      ))}
      <div style={{ ...row, justifyContent: "flex-start" }}>
        {/* The button's type is its option: core writes it, so it goes on the Context. */}
        <button.Context type="submit">
          <button data-variant="solid" mix={button.root()}>
            Save
          </button>
        </button.Context>
        <output>{submitted}</output>
      </div>
    </form>
  )
})
