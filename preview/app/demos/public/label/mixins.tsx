import { clientEntry, css, on, type Handle } from "remix/component"
import { label } from "ui-sdk-remix/label"

const row = css({ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "1rem" })

export const LabelMixins = clientEntry(import.meta.url, function LabelMixins(handle: Handle) {
  let wifi = false

  return () => (
    <label.Context>
      <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem", width: "min(100%, 18rem)" }}>
        <div mix={row}>
          <label mix={label.root()} for="label-mixins-wifi">
            Wi-Fi
          </label>
          <button
            id="label-mixins-wifi"
            type="button"
            role="switch"
            data-slot="switch"
            aria-checked={wifi}
            data-checked={wifi ? "" : undefined}
            data-unchecked={wifi ? undefined : ""}
            mix={on("click", () => {
              wifi = !wifi
              handle.update()
            })}
          >
            <span data-slot="switch-thumb" data-checked={wifi ? "" : undefined} />
          </button>
        </div>
        <p style={{ margin: 0 }}>
          <small>Wi-Fi is {wifi ? "on" : "off"}. Double-click the label: its text stays unselected.</small>
        </p>
      </div>
    </label.Context>
  )
})
