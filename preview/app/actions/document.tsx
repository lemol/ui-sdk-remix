import type { ScriptEntry } from "remix/assets"
import { unsafeHTML, type Handle, type RemixNode } from "remix/component"
import { ImportMap } from "remix/component/server"
import { assets, getHref, getMainScriptEntry } from "../assets.ts"

export type DocumentProps = {
  title: string
  description?: string
  scriptEntry: ScriptEntry
  /** Stylesheet URLs: core's default look, the site's, then the page's. */
  styles: string[]
  children?: RemixNode
}

/**
 * Applies the saved theme before the first paint, so a dark page never
 * flashes light. The theme switch keeps it up to date afterwards, and the
 * document's `data-rmx-preserve-attrs` keeps it across client navigations,
 * whose incoming `<html>` has no `data-theme`.
 */
const themeScript = `try{var t=localStorage.getItem("theme");if(t==="light"||t==="dark")document.documentElement.dataset.theme=t}catch(e){}`

export function Document(handle: Handle<DocumentProps>) {
  return () => {
    const { title, description, scriptEntry, styles, children } = handle.props
    const { href, importMap, preloads } = scriptEntry
    return (
      <html lang="en" data-rmx-preserve-attrs="data-theme">
        <head>
          <meta charSet="utf-8" />
          <meta name="viewport" content="width=device-width, initial-scale=1" />
          <title>{title}</title>
          {description && <meta name="description" content={description} />}
          <meta name="color-scheme" content="light dark" />
          <script innerHTML={unsafeHTML(themeScript)} />
          {styles.map((style) => (
            <link key={style} rel="stylesheet" href={style} />
          ))}
          <ImportMap value={importMap} />
          {preloads.map((preload) => (
            <link key={preload} rel="modulepreload" href={preload} />
          ))}
          <script type="module" src={href} />
        </head>
        <body>{children}</body>
      </html>
    )
  }
}

/**
 * What every page's document needs: the browser entry, core's default look
 * for the components (`@ui-sdk/core/web.css`, in its own `ui-sdk` layer), the
 * site's stylesheet, then `styles`.
 */
export async function documentAssets(styles: string[] = []) {
  const [scriptEntry, theme, site, ...rest] = await Promise.all([
    getMainScriptEntry(),
    assets.getHref(Bun.fileURLToPath(import.meta.resolve("@ui-sdk/core/web.css"))),
    getHref("ui/public/site.css"),
    ...styles.map((style) => getHref(style)),
  ])
  return { scriptEntry, styles: [theme, site, ...rest] }
}
