import { clientEntry } from "remix/component"
import { Collapsible, CollapsiblePanel, CollapsibleTrigger } from "ui-sdk-remix/collapsible"

const repositories = ["remix-run/remix", "vercel-labs/ui", "oven-sh/bun", "microsoft/typescript"]

export const CollapsibleDemo = clientEntry(import.meta.url, function CollapsibleDemo() {
  return () => (
    <Collapsible class="collapsible">
      <div class="collapsible-header">
        <span>
          <strong>@ada</strong> starred 4 repositories
        </span>
        <CollapsibleTrigger class="collapsible-trigger">{(state) => (state.open ? "Hide" : "Show all")}</CollapsibleTrigger>
      </div>
      <div class="collapsible-item">{repositories[0]}</div>
      <CollapsiblePanel class="collapsible-panel">
        {repositories.slice(1).map((repository) => (
          <div key={repository} class="collapsible-item">
            {repository}
          </div>
        ))}
      </CollapsiblePanel>
    </Collapsible>
  )
})
