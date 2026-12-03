import type { Handle } from "remix/component"
import type { CatalogEntry } from "../../docs/catalog.ts"
import { routes } from "../../routes.ts"

export function IndexPage(handle: Handle<{ entries: CatalogEntry[] }>) {
  return () => (
    <article class="page">
      <header class="page-header">
        <p class="eyebrow">ui-sdk-remix</p>
        <h1>Components</h1>
        <p class="lead">
          Unstyled, accessible components for Remix 3. The behavior comes from <code>@ui-sdk/core</code>, the
          same as UI SDK's React and Vue packages; this package renders it with Remix components and mixins, on the
          server and in the browser.
        </p>
      </header>
      <ul class="card-grid">
        {handle.props.entries.map((entry) => (
          <li key={entry.slug}>
            <a class="card" href={routes.components.show.href({ name: entry.slug })}>
              <span class="card-title">{entry.title}</span>
              <span class="card-description">{entry.description}</span>
            </a>
          </li>
        ))}
      </ul>
    </article>
  )
}
