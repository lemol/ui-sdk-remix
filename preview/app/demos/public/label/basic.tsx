import { clientEntry } from "remix/component"
import { label } from "ui-sdk-remix/label"
import { switchControl } from "ui-sdk-remix/switch"

export const LabelDemo = clientEntry(import.meta.url, function LabelDemo() {
  // Each label is its own instance, so each has its own `label.Context`.
  return () => (
    <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem", width: "min(100%, 16rem)" }}>
      <div style={{ display: "flex", flexDirection: "column", gap: "0.375rem" }}>
        <label.Context>
          <label for="label-demo-name" mix={label.root()}>
            Display name
          </label>
        </label.Context>
        <input id="label-demo-name" data-slot="input" defaultValue="Ada Lovelace" />
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
        <switchControl.Context defaultChecked>
          <button id="label-demo-sync" mix={switchControl.root()}>
            <span mix={switchControl.thumb()} />
          </button>
          <input mix={switchControl.input()} />
        </switchControl.Context>
        <label.Context>
          <label for="label-demo-sync" mix={label.root()}>
            Sync across devices
          </label>
        </label.Context>
      </div>
    </div>
  )
})
