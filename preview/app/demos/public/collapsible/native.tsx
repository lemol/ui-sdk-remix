import { clientEntry } from "remix/component"
import { collapsible } from "ui-sdk-remix/collapsible/native"

const repositories = ["remix-run/remix", "vercel-labs/ui", "oven-sh/bun", "microsoft/typescript"]

export const NativeCollapsibleDemo = clientEntry(import.meta.url, function NativeCollapsibleDemo() {
  return () => (
    <div class="starred" style={{ width: "min(100%, 20rem)" }}>
      <span>
        <strong>@ada</strong> starred 4 repositories
      </span>
      <collapsible.Context>
        {/* The summary opens its details with no script, and the stylesheet picks its label from `[open]`. */}
        <details mix={collapsible.root()}>
          <summary mix={collapsible.trigger()}>
            <span class="when-closed">Show all</span>
            <span class="when-open">Hide</span>
          </summary>
          {/* A closed panel stays in the page, hidden: the browser's find-in-page opens it. */}
          <div mix={collapsible.panel()}>
            {repositories.slice(1).map((repository) => (
              <div key={repository}>{repository}</div>
            ))}
          </div>
        </details>
      </collapsible.Context>
      <div>{repositories[0]}</div>
    </div>
  )
})
