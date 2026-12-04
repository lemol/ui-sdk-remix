import { createController } from "remix/router"
import { apiReference, mixinComposition } from "../../docs/api.ts"
import { catalog, findEntry, neighbors } from "../../docs/catalog.ts"
import type { ComponentDoc } from "../../docs/types.ts"
import { routes } from "../../routes.ts"
import { Layout } from "../../ui/layout.tsx"
import { Document, documentAssets } from "../document.tsx"
import { ComponentPage, loadExamples, tocFor } from "./component-page.tsx"
import { IndexPage } from "./index-page.tsx"

/** A component's page content, from `docs/pages/<slug>.ts` if it has one. */
async function loadDoc(slug: string): Promise<ComponentDoc | undefined> {
  const file = new URL(`../../docs/pages/${slug}.ts`, import.meta.url).pathname
  if (!(await Bun.file(file).exists())) return undefined
  return (await import(file)).default
}

export default createController(routes.components, {
  actions: {
    async index(context) {
      return context.render(
        <Document title="Components · UI SDK for Remix" description="Unstyled, accessible components for Remix 3." {...await documentAssets()}>
          <Layout current="index">
            <IndexPage entries={catalog} />
          </Layout>
        </Document>,
      )
    },

    async show(context) {
      const slug = context.params.name
      const entry = findEntry(slug)
      if (!entry) {
        return context.render(
          <Document title="Not found · UI SDK for Remix" {...await documentAssets()}>
            <Layout current="">
              <h1>Not found</h1>
              <p>
                There's no component called “{slug}”. <a href={routes.components.index.href()}>See all components</a>.
              </p>
            </Layout>
          </Document>,
          { status: 404 },
        )
      }
      const doc = await loadDoc(slug)
      const [api, examples] = await Promise.all([apiReference(slug), loadExamples(doc)])
      const styles = doc?.styles ? [`demos/public/${doc.styles}`] : []
      return context.render(
        <Document title={`${entry.title} · UI SDK for Remix`} description={entry.description} {...await documentAssets(styles)}>
          <Layout current={slug} toc={tocFor(doc, examples)}>
            <ComponentPage
              entry={entry}
              doc={doc}
              api={api}
              mixins={doc?.composition && api ? mixinComposition(doc.composition, api.mixinParts) : undefined}
              examples={examples}
              pager={neighbors(slug)}
            />
          </Layout>
        </Document>,
      )
    },
  },
})
