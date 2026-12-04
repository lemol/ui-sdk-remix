import { clientEntry, type Handle } from "remix/component"
import { collapsible } from "ui-sdk-remix/collapsible"

const repositories = ["remix-run/remix", "vercel-labs/ui", "oven-sh/bun", "microsoft/typescript"]

/** The trigger's label, read from the nearest collapsible: it renders again when `open` changes. */
function TriggerLabel(handle: Handle) {
  return () => (collapsible.read(handle).state.open ? "Hide" : "Show all")
}

/**
 * The rest of the list, rendered only while the panel is present: a mixin
 * keeps a closed panel's element in the page, hidden, so leaving it out
 * keeps the closed list out of the page.
 */
function Rest(handle: Handle) {
  return () =>
    collapsible.read(handle).present("panel") && (
      <div mix={collapsible.panel()}>
        {repositories.slice(1).map((repository) => (
          <div key={repository}>{repository}</div>
        ))}
      </div>
    )
}

export const CollapsibleDemo = clientEntry(import.meta.url, function CollapsibleDemo() {
  return () => (
    <collapsible.Context>
      <div mix={collapsible.root()} style={{ width: "min(100%, 20rem)" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "0.75rem" }}>
          <span>
            <strong>@ada</strong> starred 4 repositories
          </span>
          <button mix={collapsible.trigger()}>
            <TriggerLabel />
          </button>
        </div>
        <div>{repositories[0]}</div>
        <Rest />
      </div>
    </collapsible.Context>
  )
})
