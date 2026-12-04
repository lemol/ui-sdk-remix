import { clientEntry, type Handle, type RemixNode } from "remix/component"
import { tree } from "ui-sdk-remix/tree"

type Page = { slug: string; title: string; pages?: Page[] }

const docs: Page[] = [
  {
    slug: "start",
    title: "Getting started",
    pages: [
      { slug: "install", title: "Installation" },
      { slug: "first-component", title: "Your first component" },
    ],
  },
  {
    slug: "guides",
    title: "Guides",
    pages: [
      { slug: "styling", title: "Styling" },
      {
        slug: "forms",
        title: "Forms",
        pages: [
          { slug: "validation", title: "Validation" },
          { slug: "submission", title: "Submission" },
        ],
      },
    ],
  },
  { slug: "changelog", title: "Changelog" },
]

/**
 * Each page in a `tree.ItemContext`, which tells its label, indicator and
 * group which item they belong to, and the items inside it their parent.
 */
function pages(list: Page[], parent = ""): RemixNode {
  return list.map((page) => {
    const path = `${parent}${page.slug}`
    return (
      <tree.ItemContext key={path} value={path} label={page.title} branch={!!page.pages}>
        <div mix={tree.item()}>
          <span mix={tree.label()}>
            {page.pages && <span mix={tree.indicator()} />}
            {page.title}
          </span>
          {page.pages && <div mix={tree.group()}>{pages(page.pages, `${path}/`)}</div>}
        </div>
      </tree.ItemContext>
    )
  })
}

export const TreeMixins = clientEntry(import.meta.url, function TreeMixins(handle: Handle) {
  let page: string | null = "guides/styling"
  let expanded = ["guides"]

  return () => (
    <div>
      <tree.Context defaultValue="guides/styling" defaultExpanded={["guides"]}>
        <div
          aria-label="Documentation"
          mix={[
            tree.root(),
            tree.onValueChange((event) => {
              page = event.value as string | null
              handle.update()
            }),
            tree.onExpandedChange((event) => {
              expanded = event.value
              handle.update()
            }),
          ]}
        >
          {pages(docs)}
        </div>
      </tree.Context>
      <p>
        Page: <code>{page ?? "none"}</code> · Open: <code>{expanded.join(", ") || "none"}</code>
      </p>
    </div>
  )
})
