import { createController } from "remix/router"
import { apiReference, mixinComposition } from "../../docs/api.ts"
import { catalog, findEntry, neighbors } from "../../docs/catalog.ts"
import { nativeExports, nativeSlugs, pageHref, type Engine } from "../../docs/native.ts"
import type { ComponentDoc } from "../../docs/types.ts"
import { routes } from "../../routes.ts"
import { Layout } from "../../ui/layout.tsx"
import { Document, documentAssets } from "../document.tsx"
import { NotFoundPage } from "../not-found.tsx"
import { ComponentPage, loadExamples, tocFor } from "./component-page.tsx"
import { IndexPage } from "./index-page.tsx"
import { NativePage, nativeTocFor } from "./native-page.tsx"

/** A component's page content, from `docs/pages/<slug>.ts` if it has one. */
async function loadDoc(slug: string): Promise<ComponentDoc | undefined> {
  const file = new URL(`../../docs/pages/${slug}.ts`, import.meta.url).pathname
  if (!(await Bun.file(file).exists())) return undefined
  return (await import(file)).default
}

type Context = { params: { name: string }; render: (node: any, init?: ResponseInit) => Response | Promise<Response> }

async function index(context: Pick<Context, "render">, engine: Engine) {
  return context.render(
    <Document title="Components · UI SDK for Remix" description="Unstyled, accessible components for Remix 3." {...await documentAssets()}>
      <Layout current="index" engine={engine} counterpart={pageHref(engine === "native" ? "core" : "native")}>
        <IndexPage entries={catalog} engine={engine} />
      </Layout>
    </Document>,
  )
}

async function show(context: Context, engine: Engine) {
  const slug = context.params.name
  const entry = findEntry(slug)
  if (!entry) {
    return context.render(await NotFoundPage({ message: <>There's no component called “{slug}”.</> }), { status: 404 })
  }
  const doc = await loadDoc(slug)
  const counterpart = pageHref(engine === "native" ? "core" : "native", slug)
  if (engine === "native" && nativeSlugs.has(slug)) {
    const [exports, examples] = await Promise.all([nativeExports(slug), loadExamples(doc?.native)])
    const styles = doc?.native?.styles ? [`demos/public/${doc.native.styles}`] : []
    return context.render(
      <Document title={`${entry.title} (native) · UI SDK for Remix`} description={entry.description} {...await documentAssets(styles)}>
        <Layout current={slug} engine={engine} counterpart={counterpart} toc={nativeTocFor(doc?.native, examples)}>
          <NativePage entry={entry} doc={doc?.native} exports={exports} examples={examples} pager={neighbors(slug)} />
        </Layout>
      </Document>,
    )
  }
  const [api, examples] = await Promise.all([apiReference(slug), loadExamples(doc)])
  const styles = doc?.styles ? [`demos/public/${doc.styles}`] : []
  return context.render(
    <Document title={`${entry.title} · UI SDK for Remix`} description={entry.description} {...await documentAssets(styles)}>
      <Layout current={slug} engine={engine} counterpart={counterpart} toc={tocFor(doc, examples)}>
        <ComponentPage
          entry={entry}
          doc={doc}
          api={api}
          mixins={doc?.composition && api ? mixinComposition(doc.composition, api.mixinParts) : undefined}
          examples={examples}
          pager={neighbors(slug)}
          engine={engine}
        />
      </Layout>
    </Document>,
  )
}

export default createController(routes.components, {
  actions: {
    index: (context) => index(context, "core"),
    show: (context) => show(context, "core"),
  },
})

/** The same pages under `/native`, with each component's native entry where it has one. */
export const nativeController = createController(routes.native, {
  actions: {
    index: (context) => index(context, "native"),
    show: (context) => show(context, "native"),
  },
})
