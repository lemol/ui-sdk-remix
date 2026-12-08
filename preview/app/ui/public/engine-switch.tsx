import { clientEntry, navigate, type Handle } from "remix/component"
import { Switch, SwitchThumb } from "ui-sdk-remix/switch"

/**
 * Moves between a component's page and its native one, which holds the same
 * examples on the browser's own elements. The page it's on says which is on.
 */
export const EngineSwitch = clientEntry(import.meta.url, function EngineSwitch(handle: Handle<{ native: boolean; href: string }>) {
  return () => (
    <label class="engine-switch">
      <span>Native</span>
      <Switch checked={handle.props.native} aria-label="Native components" onCheckedChange={() => void navigate(handle.props.href)}>
        <SwitchThumb />
      </Switch>
    </label>
  )
})
