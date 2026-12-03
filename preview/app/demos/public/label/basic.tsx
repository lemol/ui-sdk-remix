import { clientEntry } from "remix/component"
import { Label } from "ui-sdk-remix/label"
import { Switch, SwitchThumb } from "ui-sdk-remix/switch"

export const LabelDemo = clientEntry(import.meta.url, function LabelDemo() {
  return () => (
    <div class="label-demo">
      <div class="label-stack">
        <Label for="label-demo-name" class="label">
          Display name
        </Label>
        <input id="label-demo-name" class="label-input" defaultValue="Ada Lovelace" />
      </div>
      <div class="label-row">
        <Switch id="label-demo-sync" class="label-switch" defaultChecked>
          <SwitchThumb class="label-switch-thumb" />
        </Switch>
        <Label for="label-demo-sync" class="label">
          Sync across devices
        </Label>
      </div>
    </div>
  )
})
