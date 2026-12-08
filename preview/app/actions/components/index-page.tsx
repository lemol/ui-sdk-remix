import type { Handle } from "remix/component"
import type { CatalogEntry } from "../../docs/catalog.ts"
import { installCommands, repository } from "../../docs/install.ts"
import { nativeSlugs, pageHref, type Engine } from "../../docs/native.ts"
import { CodeBlock } from "./component-page.tsx"

export function IndexPage(handle: Handle<{ entries: CatalogEntry[]; engine?: Engine }>) {
  const engine = () => handle.props.engine ?? "core"
  return () => (
    <article class="page">
      <header class="page-header">
        <p class="eyebrow">ui-sdk-remix</p>
        <h1>Components</h1>
        <p class="lead">
          Unstyled, accessible components for Remix 3. The behavior comes from <code>@ui-sdk/core</code>; this
          package renders it with Remix components and mixins, on the server and in the browser.
        </p>
      </header>
      <section aria-labelledby="installation">
        <h2 id="installation">Installation</h2>
        <p>
          It isn't on npm yet, so install it from <a href={repository}>GitHub</a>, at the latest commit on{" "}
          <code>main</code>. <code>@ui-sdk/core</code> is pinned to the version this package builds on. npm 12
          installs from Git only with <code>--allow-git</code>.
        </p>
        <CodeBlock code={installCommands} language="sh" />
        <p>
          Then set <code>"jsxImportSource": "remix/component"</code> in <code>tsconfig.json</code>. The package
          ships TypeScript source, so use it through Bun or a bundler.
        </p>
      </section>
      <h2>All components</h2>
      <ul class="card-grid">
        {handle.props.entries.map((entry) => (
          <li key={entry.slug}>
            <a class="card" href={pageHref(engine(), entry.slug)}>
              <span class="card-title">
                {entry.title}
                {engine() === "native" && nativeSlugs.has(entry.slug) && <span class="engine-badge">Native</span>}
              </span>
              <span class="card-description">{entry.description}</span>
            </a>
          </li>
        ))}
      </ul>
    </article>
  )
}
