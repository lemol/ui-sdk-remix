import type { Handle, RemixNode } from "remix/component"
import { catalog } from "../docs/catalog.ts"
import { repository } from "../docs/install.ts"
import { nativeSlugs, pageHref, type Engine } from "../docs/native.ts"
import { routes } from "../routes.ts"
import { EngineSwitch } from "./public/engine-switch.tsx"
import { SiteSearch } from "./public/site-search.tsx"
import { ThemeSwitch } from "./public/theme-switch.tsx"

export type TocItem = { id: string; title: string; depth?: 2 | 3 }

type LayoutProps = {
  /** The current component's slug, or "index" for the overview. */
  current: string
  toc?: TocItem[]
  /** Which pages the links lead to. @defaultValue "core" */
  engine?: Engine
  /** This page for the other engine, which the Native switch goes to. */
  counterpart?: string
  children?: RemixNode
}

const searchItems = catalog.map((entry) => ({
  title: entry.title,
  description: entry.description,
  href: routes.components.show.href({ name: entry.slug }),
}))

const nativeSearchItems = searchItems.map((item, index) => ({ ...item, href: pageHref("native", catalog[index]!.slug) }))

/** The header, the sidebar of components, the page, and its outline. */
export function Layout(handle: Handle<LayoutProps>) {
  return () => {
    const { current, toc, engine = "core", counterpart, children } = handle.props
    return (
      <div class="site">
        <a class="skip-link" href="#content">
          Skip to content
        </a>
        <header class="site-header">
          <a class="brand" href={pageHref(engine)}>
            <span class="brand-name">UI SDK</span>
            <span class="brand-framework">Remix</span>
          </a>
          <nav class="site-nav" aria-label="Main">
            <a href={pageHref(engine)} aria-current={current ? "page" : undefined}>
              Components
            </a>
            <a href="https://ui-sdk.dev/docs" rel="external">
              UI SDK docs
            </a>
            <a href={repository} rel="external">
              GitHub
            </a>
          </nav>
          <div class="site-actions">
            <SiteSearch items={engine === "native" ? nativeSearchItems : searchItems} />
            {counterpart && <EngineSwitch native={engine === "native"} href={counterpart} />}
            <ThemeSwitch />
          </div>
        </header>
        <div class="site-body">
          <aside class="sidebar" aria-label="Components">
            <nav>
              <p class="sidebar-heading">Get started</p>
              <ul>
                <li>
                  <a href={pageHref(engine)} aria-current={current === "index" ? "page" : undefined}>
                    Overview
                  </a>
                </li>
              </ul>
              <p class="sidebar-heading">Components</p>
              <ul>
                {catalog.map((entry) => (
                  <li key={entry.slug}>
                    <a
                      href={pageHref(engine, entry.slug)}
                      aria-current={current === entry.slug ? "page" : undefined}
                      data-core-only={engine === "native" && !nativeSlugs.has(entry.slug) ? "" : undefined}
                    >
                      {entry.title}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          </aside>
          <main id="content" class="content" tabIndex={-1}>
            {children}
          </main>
          {toc && toc.length > 0 && (
            <aside class="toc" aria-label="On this page">
              <p class="toc-heading">On this page</p>
              <ul>
                {toc.map((item) => (
                  <li key={item.id} data-depth={item.depth ?? 2}>
                    <a href={`#${item.id}`}>{item.title}</a>
                  </li>
                ))}
              </ul>
            </aside>
          )}
        </div>
      </div>
    )
  }
}
