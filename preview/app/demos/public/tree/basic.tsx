import { clientEntry, type Handle, type RemixNode } from "remix/component"
import { Tree, TreeGroup, TreeItem, TreeItemIndicator, TreeItemLabel } from "ui-sdk-remix/tree"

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

function renderItems(nodes: Node[], parent = ""): RemixNode {
  return nodes.map((node) => {
    const path = `${parent}${node.name}`
    return (
      <TreeItem key={path} value={path} class="tree-item">
        <TreeItemLabel class="tree-row">
          {node.children ? (
            <TreeItemIndicator class="tree-indicator">
              <svg viewBox="0 0 16 16" aria-hidden="true">
                <path d="m6 4 4 4-4 4" fill="none" stroke="currentColor" stroke-width="1.5" />
              </svg>
            </TreeItemIndicator>
          ) : (
            <span class="tree-indicator-space" />
          )}
          <svg class="tree-icon" viewBox="0 0 16 16" aria-hidden="true">
            <path d={node.children ? folder : file} fill="none" stroke="currentColor" stroke-width="1.2" stroke-linejoin="round" />
          </svg>
          {node.name}
        </TreeItemLabel>
        {node.children && <TreeGroup class="tree-group">{renderItems(node.children, `${path}/`)}</TreeGroup>}
      </TreeItem>
    )
  })
}

export const TreeDemo = clientEntry(import.meta.url, function TreeDemo(handle: Handle) {
  let opened = ""

  return () => (
    <div class="tree-demo">
      <Tree
        class="tree"
        aria-label="Project files"
        defaultExpanded={["app"]}
        defaultValue="app/routes.ts"
        onAction={(value) => {
          opened = value
          handle.update()
        }}
      >
        {renderItems(files)}
      </Tree>
      <p class="tree-output" aria-live="polite">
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
