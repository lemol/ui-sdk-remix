import type { Handle, RemixNode } from "remix/component"
import type { ApiReference, Field, PartDoc, PrimitiveDoc } from "../../docs/api.ts"
import type { CatalogEntry } from "../../docs/catalog.ts"
import { installCommands, repository } from "../../docs/install.ts"
import { pageHref, type Engine } from "../../docs/native.ts"
import type { ComponentDoc, Example } from "../../docs/types.ts"
import { highlight, languageOf } from "../../ui/highlight.tsx"
import { inline } from "../../ui/inline.tsx"
import type { TocItem } from "../../ui/layout.tsx"
import { ExampleCode, type ExampleFile } from "../../ui/public/example-code.tsx"

const demos = new URL("../../demos/public/", import.meta.url).pathname

export type LoadedExample = Example & { id: string; files: ExampleFile[] }

const slugify = (text: string) =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")

async function readFile(file: string): Promise<ExampleFile> {
  const source = (await Bun.file(`${demos}${file}`).text()).trimEnd()
  const name = file.split("/").pop()!
  return { name, source, code: highlight(source, languageOf(name)) }
}

/** Each example with its files, highlighted, for the code tabs. */
export async function loadExamples(doc: Pick<ComponentDoc, "examples" | "styles"> | undefined): Promise<LoadedExample[]> {
  if (!doc) return []
  const styles = doc.styles ? await readFile(doc.styles) : undefined
  return Promise.all(
    doc.examples.map(async (example, index) => ({
      ...example,
      id: index === 0 ? "demo" : `example-${slugify(example.title)}`,
      files: [await readFile(example.file), ...(styles ? [styles] : [])],
    })),
  )
}

export function tocFor(doc: ComponentDoc | undefined, examples: LoadedExample[]): TocItem[] {
  const toc: TocItem[] = [
    { id: "installation", title: "Installation" },
    { id: "usage", title: "Usage" },
  ]
  if (examples.length > 1) {
    toc.push({ id: "examples", title: "Examples" })
    for (const example of examples.slice(1)) toc.push({ id: example.id, title: example.title, depth: 3 })
  }
  if (doc?.keyboard?.length) toc.push({ id: "keyboard", title: "Keyboard" })
  if (doc?.notes) toc.push({ id: "notes", title: "Notes" })
  toc.push({ id: "api-reference", title: "API Reference" })
  return toc
}

export function CodeBlock(handle: Handle<{ code: string; file?: string; language?: "tsx" | "css" | "sh" }>) {
  return () => {
    const { code, file, language } = handle.props
    return (
      <figure class="code-block">
        {file && <figcaption>{file}</figcaption>}
        <pre>
          <code>{highlight(code, language ?? (file ? languageOf(file) : "tsx"))}</code>
        </pre>
      </figure>
    )
  }
}

export function ExampleView(handle: Handle<{ example: LoadedExample; label: string }>) {
  return () => {
    const { example, label } = handle.props
    const Demo = example.component
    return (
      <div class="example">
        <div class="example-preview">
          <Demo />
        </div>
        <ExampleCode label={label} files={example.files} />
      </div>
    )
  }
}

function FieldTable(handle: Handle<{ fields: Field[]; caption: string; kind: "prop" | "state" }>) {
  return () => {
    const { fields, caption, kind } = handle.props
    return (
      <div class="table-scroll">
        <table class="api-table">
          <caption>{caption}</caption>
          <thead>
            <tr>
              <th scope="col">{kind === "prop" ? "Prop" : "Field"}</th>
              <th scope="col">Type</th>
              {kind === "prop" && <th scope="col">Default</th>}
              <th scope="col">Description</th>
            </tr>
          </thead>
          <tbody>
            {fields.map((field) => (
              <tr key={field.name}>
                <th scope="row">
                  <code>{field.name}</code>
                </th>
                <td>
                  <code class="api-type">{field.type || "—"}</code>
                </td>
                {kind === "prop" && <td>{field.defaultValue ? <code>{field.defaultValue}</code> : "—"}</td>}
                <td>{field.description ? inline(field.description) : "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    )
  }
}

function StateDetails(handle: Handle<{ name: string; fields: Field[] }>) {
  return () =>
    handle.props.fields.length > 0 && (
      <details class="api-state">
        <summary>
          State for <code>render</code> and functions of state
        </summary>
        <FieldTable fields={handle.props.fields} caption={`${handle.props.name} state`} kind="state" />
      </details>
    )
}

function PartReference(handle: Handle<{ part: PartDoc }>) {
  return () => {
    const { part } = handle.props
    return (
      <section class="api-part" aria-labelledby={`api-${part.name}`}>
        <h4 id={`api-${part.name}`}>
          <code>{part.name}</code>
          <span class="api-slot">data-slot="{part.dataSlot}"</span>
        </h4>
        {part.description && <p>{inline(part.description)}</p>}
        {part.props.length > 0 && <FieldTable fields={part.props} caption={`${part.name} props`} kind="prop" />}
        <StateDetails name={part.name} fields={part.state} />
      </section>
    )
  }
}

function PrimitiveReference(handle: Handle<{ primitive: PrimitiveDoc }>) {
  return () => {
    const { primitive } = handle.props
    return (
      <section class="api-primitive" aria-labelledby={`api-${primitive.name}`}>
        <h3 id={`api-${primitive.name}`}>
          <code>{primitive.name}</code>
          {primitive.parts.length > 0 || primitive.options.length > 0 ? <span class="api-slot">data-slot="{primitive.dataSlot}"</span> : null}
        </h3>
        {primitive.description && <p>{inline(primitive.description)}</p>}
        {primitive.options.length > 0 && <FieldTable fields={primitive.options} caption={`${primitive.name} props`} kind="prop" />}
        <StateDetails name={primitive.name} fields={primitive.state} />
        {primitive.parts.map((part) => (
          <PartReference key={part.name} part={part} />
        ))}
      </section>
    )
  }
}

type ComponentPageProps = {
  entry: CatalogEntry
  doc: ComponentDoc | undefined
  api: ApiReference | undefined
  /** The composition written with the entry's mixins, when every part in it has one. */
  mixins: string | undefined
  examples: LoadedExample[]
  pager: { previous?: CatalogEntry | undefined; next?: CatalogEntry | undefined }
  /** `"native"` when the page is shown among the native ones, for a component with no native entry. */
  engine?: Engine
}

export function ComponentPage(handle: Handle<ComponentPageProps>) {
  return () => {
    const { entry, doc, api, mixins, examples, pager, engine = "core" } = handle.props
    const [first, ...rest] = examples
    const imports = api?.components ?? []
    const usage = `import {\n${imports.map((name) => `  ${name},`).join("\n")}\n} from "ui-sdk-remix/${entry.slug}"`
    // The entry's own namespace first, like `dialog` before `alertDialog`.
    const own = entry.slug.replace(/-(\w)/g, (_, char: string) => char.toUpperCase())
    const namespaces = [...(api?.namespaces ?? [])].sort((a, b) => Number(b.name === own) - Number(a.name === own))
    const namespaceUsage = `import { ${namespaces.map((ns) => ns.name).join(", ")} } from "ui-sdk-remix/${entry.slug}"`
    return (
      <article class="page">
        <header class="page-header">
          <p class="eyebrow">
            <a href={pageHref(engine)}>Components</a>
          </p>
          <h1>{entry.title}</h1>
          <p class="lead">{entry.description}</p>
        </header>

        {engine === "native" && (
          <p class="callout">
            {entry.title} has no native entry: HTML has no element that does this by itself. This is the
            component built on <code>@ui-sdk/core</code>.
          </p>
        )}

        {first ? (
          <section class="example-section" aria-label={`${entry.title} demo`}>
            {first.description && <p>{typeof first.description === "string" ? inline(first.description) : first.description}</p>}
            <ExampleView example={first} label={entry.title} />
          </section>
        ) : (
          <p class="callout">This component has no live example yet. Its API is below.</p>
        )}

        <section aria-labelledby="installation">
          <h2 id="installation">Installation</h2>
          <p>
            It isn't on npm yet: install it from <a href={repository}>GitHub</a>.
          </p>
          <CodeBlock code={installCommands} language="sh" />
        </section>

        <section aria-labelledby="usage">
          <h2 id="usage">Usage</h2>
          {namespaces.length > 0 && (
            <>
              <p>
                <code>{namespaces[0]!.name}.Context</code> owns the behavior, and each part is a mixin on
                an element you write. Style it with <code>css()</code> from its attributes, like{" "}
                <code>[data-state]</code> or <code>[aria-selected]</code>.
              </p>
              <CodeBlock code={namespaceUsage} />
              {mixins ? (
                <>
                  <p>The parts nest like this:</p>
                  <CodeBlock code={mixins} />
                </>
              ) : (
                <ul class="usage-mixins">
                  {namespaces.map((ns) => (
                    <li key={ns.name}>
                      <code>{ns.name}</code>: <code>Context</code>
                      {ns.providers.map((provider) => (
                        <span key={provider}>
                          , <code>{provider}</code>
                        </span>
                      ))}
                      {ns.mixins.map((mixin) => (
                        <span key={mixin}>
                          , <code>{mixin}()</code>
                        </span>
                      ))}
                    </li>
                  ))}
                </ul>
              )}
              {namespaces.some((ns) => ns.listeners.length > 0) && (
                <>
                  <p>
                    Changes are DOM events that bubble from the part that made them. Each carries <code>value</code>,{" "}
                    <code>reason</code>, <code>source</code> and <code>cause</code>, and <code>preventDefault()</code>{" "}
                    cancels the change where it can be canceled. Listen with:
                  </p>
                  <ul class="usage-events">
                    {namespaces.flatMap((ns) =>
                      ns.listeners.map((listener) => (
                        <li key={listener.type}>
                          <code>{`${ns.name}.${listener.name}(handler)`}</code>, for <code>{listener.type}</code>
                        </li>
                      )),
                    )}
                  </ul>
                </>
              )}
            </>
          )}
          {imports.length > 0 && (
            <>
              {namespaces.length > 0 && (
                <h3 id="usage-components">Components</h3>
              )}
              <p>
                {namespaces.length > 0
                  ? "The same parts as components, built on the namespace, each with its element:"
                  : "The parts as components, each with its element:"}
              </p>
              <CodeBlock code={usage} />
            </>
          )}
          {doc?.composition && (
            <>
              <p>The components nest like this:</p>
              <CodeBlock code={doc.composition} />
            </>
          )}
          <p>
            Every part component takes its element's props, <code>class</code>, <code>style</code> and{" "}
            <code>children</code> as values or functions of its state, <code>render</code> to render your own element,
            and <code>mix</code> for Remix mixins, which run before the part's own.
          </p>
        </section>

        {rest.length > 0 && (
          <section aria-labelledby="examples">
            <h2 id="examples">Examples</h2>
            {rest.map((example) => (
              <section key={example.id} class="example-section" aria-labelledby={example.id}>
                <h3 id={example.id}>{example.title}</h3>
                {example.description && <p>{typeof example.description === "string" ? inline(example.description) : example.description}</p>}
                <ExampleView example={example} label={`${entry.title}: ${example.title}`} />
              </section>
            ))}
          </section>
        )}

        {doc?.keyboard && doc.keyboard.length > 0 && (
          <section aria-labelledby="keyboard">
            <h2 id="keyboard">Keyboard</h2>
            <div class="table-scroll">
              <table class="api-table">
                <thead>
                  <tr>
                    <th scope="col">Keys</th>
                    <th scope="col">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {doc.keyboard.map(([keys, action]) => (
                    <tr key={keys}>
                      <th scope="row">
                        {keys.split(" ").map((key) => (
                          <kbd>{key}</kbd>
                        ))}
                      </th>
                      <td>{inline(action)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {doc?.notes && (
          <section aria-labelledby="notes">
            <h2 id="notes">Notes</h2>
            {typeof doc.notes === "string" || (Array.isArray(doc.notes) && doc.notes.every((note) => typeof note === "string"))
              ? [doc.notes].flat().map((note) => <p>{inline(note as string)}</p>)
              : doc.notes}
          </section>
        )}

        <section aria-labelledby="api-reference">
          <h2 id="api-reference">API Reference</h2>
          {api && (api.primitives.length > 0 || api.extra.length > 0) ? (
            api.primitives.map((primitive) => <PrimitiveReference key={primitive.name} primitive={primitive} />)
          ) : (
            <p>
              {imports.length > 0 ? (
                <>
                  Exports: {imports.map((name, index) => [index > 0 && ", ", <code>{name}</code>])}.
                </>
              ) : (
                "See the source for this entry's exports."
              )}
            </p>
          )}
          {api && api.extra.length > 0 && (
            <section class="api-primitive" aria-labelledby="api-more">
              <h3 id="api-more">{api.primitives.length > 0 ? "More components" : "Components"}</h3>
              {api.extra.map((part) => (
                <section key={part.name} class="api-part" aria-labelledby={`api-${part.name}`}>
                  <h4 id={`api-${part.name}`}>
                    <code>{part.name}</code>
                  </h4>
                  {part.description && <p>{inline(part.description)}</p>}
                </section>
              ))}
            </section>
          )}
          {api && api.other.length > 0 && (
            <p>
              Also exported:{" "}
              {api.other.map((name, index) => [index > 0 && ", ", <code>{name}</code>] as RemixNode)}.
            </p>
          )}
        </section>

        <nav class="pager" aria-label="Components">
          {pager.previous ? (
            <a class="pager-link" rel="prev" href={pageHref(engine, pager.previous.slug)}>
              <span class="pager-label">Previous</span>
              <span class="pager-title">{pager.previous.title}</span>
            </a>
          ) : (
            <span />
          )}
          {pager.next && (
            <a class="pager-link pager-next" rel="next" href={pageHref(engine, pager.next.slug)}>
              <span class="pager-label">Next</span>
              <span class="pager-title">{pager.next.title}</span>
            </a>
          )}
        </nav>
      </article>
    )
  }
}
