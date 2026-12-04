import { clientEntry } from "remix/component"
import { Collapsible, CollapsiblePanel, CollapsibleTrigger } from "ui-sdk-remix/collapsible"

const repositories = ["remix-run/remix", "vercel-labs/ui", "oven-sh/bun", "microsoft/typescript"]

export const CollapsibleDemo = clientEntry(import.meta.url, function CollapsibleDemo() {
  return () => (
    <Collapsible style={{ width: "min(100%, 20rem)" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "0.75rem" }}>
        <span>
          <strong>@ada</strong> starred 4 repositories
        </span>
        <CollapsibleTrigger>{(state) => (state.open ? "Hide" : "Show all")}</CollapsibleTrigger>
      </div>
      <div>{repositories[0]}</div>
      <CollapsiblePanel>
        {repositories.slice(1).map((repository) => (
          <div key={repository}>{repository}</div>
        ))}
      </CollapsiblePanel>
    </Collapsible>
  )
})
