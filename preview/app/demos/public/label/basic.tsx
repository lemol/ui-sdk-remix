import { clientEntry } from "remix/component"
import { Label } from "ui-sdk-remix/label"
import { Switch, SwitchThumb } from "ui-sdk-remix/switch"

export const LabelDemo = clientEntry(import.meta.url, function LabelDemo() {
  return () => (
    <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem", width: "min(100%, 16rem)" }}>
      <div style={{ display: "flex", flexDirection: "column", gap: "0.375rem" }}>
        <Label for="label-demo-name">Display name</Label>
        <input id="label-demo-name" data-slot="input" defaultValue="Ada Lovelace" />
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
        <Switch id="label-demo-sync" defaultChecked>
          <SwitchThumb />
        </Switch>
        <Label for="label-demo-sync">Sync across devices</Label>
      </div>
    </div>
  )
})
