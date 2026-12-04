import type { RemixNode } from "remix/component"
import { routes } from "../routes.ts"
import { Layout } from "../ui/layout.tsx"
import { Document, documentAssets } from "./document.tsx"

/**
 * The page for a URL that shows nothing: an unknown component, or a path no
 * route matches. The static build writes the second as `404.html`.
 */
export async function NotFoundPage({ message = "There's no page here." }: { message?: RemixNode } = {}) {
  return (
    <Document title="Not found · UI SDK for Remix" {...await documentAssets()}>
      <Layout current="">
        <h1>Not found</h1>
        <p>
          {message} <a href={routes.components.index.href()}>See all components</a>.
        </p>
      </Layout>
    </Document>
  )
}
