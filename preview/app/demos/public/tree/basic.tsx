import { clientEntry, type Handle, type RemixNode } from "remix/component"
import { tree } from "ui-sdk-remix/tree"

type Node = { name: string; children?: Node[] }

const files: Node[] = [
  {
    name: "app",
    children: [
      { name: "actions", children: [{ name: "controller.tsx" }, { name: "document.tsx" }] },
      { name: "routes.ts" },
      { name: "router.ts" },
    ],
  },
  { name: "public", children: [{ name: "favicon.svg" }] },
  { name: "package.json" },
  { name: "README.md" },
]

const folder = "M1.5 4.5v8h13v-7h-7l-1.5-1.5h-4.5z"
const file = "M4 1.5h5l3 3v10H4zM9 1.5v3h3"

/** Each file in a `tree.ItemContext`: its label, indicator and group read it, and the items inside take it as their parent. */
function renderItems(nodes: Node[], parent = ""): RemixNode {
  return nodes.map((node) => {
    const path = `${parent}${node.name}`
    return (
      <tree.ItemContext key={path} value={path} branch={!!node.children}>
        <div mix={tree.item()}>
          <span mix={tree.label()}>
            {node.children && <span mix={tree.indicator()} />}
            <svg viewBox="0 0 16 16" aria-hidden="true">
              <path
                d={node.children ? folder : file}
                fill="none"
                stroke="currentColor"
                stroke-width="1.2"
                stroke-linejoin="round"
              />
            </svg>
            {node.name}
          </span>
          {node.children && <div mix={tree.group()}>{renderItems(node.children, `${path}/`)}</div>}
        </div>
      </tree.ItemContext>
    )
  })
}

export const TreeDemo = clientEntry(import.meta.url, function TreeDemo(handle: Handle) {
  let opened = ""

  return () => (
    <div>
      <tree.Context
        defaultExpanded={["app"]}
        defaultValue="app/routes.ts"
        onAction={(value) => {
          opened = value
          handle.update()
        }}
      >
        <div aria-label="Project files" mix={tree.root()}>
          {renderItems(files)}
        </div>
      </tree.Context>
      <p aria-live="polite">
        {opened ? (
          <>
            Opened <code>{opened}</code>
          </>
        ) : (
          "Press an item, or Enter on it, to open it."
        )}
      </p>
    </div>
  )
})
