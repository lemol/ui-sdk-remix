import { clientEntry, type Handle } from "remix/component"
import { collapsible } from "ui-sdk-remix/collapsible"

/** Reads the nearest collapsible's state, and renders again when it changes. */
function TriggerLabel(handle: Handle) {
  return () => (collapsible.read(handle).state.open ? "Hide the release notes" : "Show the release notes")
}

export const CollapsibleMixins = clientEntry(import.meta.url, function CollapsibleMixins() {
  return () => (
    <collapsible.Context>
      <div mix={collapsible.root()} style={{ width: "min(100%, 24rem)" }}>
        <button mix={collapsible.trigger()}>
          <TriggerLabel />
        </button>
        <div mix={collapsible.panel()}>
          <ul>
            <li>Tabs, accordions and dialogs as mixins on your own elements.</li>
            <li>Changes as DOM events you can cancel.</li>
          </ul>
        </div>
      </div>
    </collapsible.Context>
  )
})
