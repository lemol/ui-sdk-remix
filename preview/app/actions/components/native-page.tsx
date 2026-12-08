import type { Handle } from "remix/component"
import type { CatalogEntry } from "../../docs/catalog.ts"
import { repository } from "../../docs/install.ts"
import { pageHref } from "../../docs/native.ts"
import type { NativeDoc } from "../../docs/types.ts"
import { inline } from "../../ui/inline.tsx"
import type { TocItem } from "../../ui/layout.tsx"
import { CodeBlock, ExampleView, type LoadedExample } from "./component-page.tsx"

type NativePageProps = {
  entry: CatalogEntry
  doc: NativeDoc | undefined
  exports: { namespaces: string[]; components: string[]; other: string[] }
  examples: LoadedExample[]
  pager: { previous?: CatalogEntry | undefined; next?: CatalogEntry | undefined }
}

export function nativeTocFor(doc: NativeDoc | undefined, examples: LoadedExample[]): TocItem[] {
  const toc: TocItem[] = [{ id: "usage", title: "Usage" }]
  if (examples.length > 1) {
    toc.push({ id: "examples", title: "Examples" })
    for (const example of examples.slice(1)) toc.push({ id: example.id, title: example.title, depth: 3 })
  }
  if (doc?.notes) toc.push({ id: "notes", title: "Notes" })
  return toc
}

const text = (value: unknown) => (typeof value === "string" ? inline(value) : (value as never))

/** A component's native entry: the same page, where the browser's own element does the work. */
export function NativePage(handle: Handle<NativePageProps>) {
  return () => {
    const { entry, doc, exports, examples, pager } = handle.props
    const [first, ...rest] = examples
    const from = `"ui-sdk-remix/${entry.slug}/native"`
    return (
      <article class="page">
        <header class="page-header">
          <p class="eyebrow">
            <a href={pageHref("native")}>Components</a> <span class="engine-badge">Native</span>
          </p>
          <h1>{entry.title}</h1>
          <p class="lead">{entry.description}</p>
        </header>

        <p class="callout">
          The native entry: the browser's own element does the work, from the server's HTML on, and the parts
          report and control it. <a href={`${repository}/blob/main/docs/native.md`}>What a native entry adds and
          what it leaves out</a>.
        </p>

        {first ? (
          <section class="example-section" aria-label={`${entry.title} demo`}>
            {first.description && <p>{text(first.description)}</p>}
            <ExampleView example={first} label={entry.title} />
          </section>
        ) : (
          <p class="callout">This native entry has no live example yet.</p>
        )}

        <section aria-labelledby="usage">
          <h2 id="usage">Usage</h2>
          {exports.namespaces.length > 0 && (
            <>
              <p>
                <code>{exports.namespaces[0]}.Context</code> reports and controls the element, and each part is a
                mixin on an element you write.
              </p>
              <CodeBlock code={`import { ${exports.namespaces.join(", ")} } from ${from}`} />
            </>
          )}
          {exports.components.length > 0 && (
            <>
              <p>The same parts as components, each with its element:</p>
              <CodeBlock code={`import {\n${exports.components.map((name) => `  ${name},`).join("\n")}\n} from ${from}`} />
            </>
          )}
          {doc?.composition && (
            <>
              <p>The components nest like this:</p>
              <CodeBlock code={doc.composition} />
            </>
          )}
          {doc?.styles && (
            <p>
              A native element isn't styled by <code>@ui-sdk/core/web.css</code> the way a core part is. The
              stylesheet beside each example gives it the same look.
            </p>
          )}
        </section>

        {rest.length > 0 && (
          <section aria-labelledby="examples">
            <h2 id="examples">Examples</h2>
            {rest.map((example) => (
              <section key={example.id} class="example-section" aria-labelledby={example.id}>
                <h3 id={example.id}>{example.title}</h3>
                {example.description && <p>{text(example.description)}</p>}
                <ExampleView example={example} label={`${entry.title}: ${example.title}`} />
              </section>
            ))}
          </section>
        )}

        {doc?.notes && (
          <section aria-labelledby="notes">
            <h2 id="notes">Notes</h2>
            {[doc.notes].flat().map((note) => (
              <p>{inline(note)}</p>
            ))}
          </section>
        )}

        <nav class="pager" aria-label="Components">
          {pager.previous ? (
            <a class="pager-link" rel="prev" href={pageHref("native", pager.previous.slug)}>
              <span class="pager-label">Previous</span>
              <span class="pager-title">{pager.previous.title}</span>
            </a>
          ) : (
            <span />
          )}
          {pager.next && (
            <a class="pager-link pager-next" rel="next" href={pageHref("native", pager.next.slug)}>
              <span class="pager-label">Next</span>
              <span class="pager-title">{pager.next.title}</span>
            </a>
          )}
        </nav>
      </article>
    )
  }
}
