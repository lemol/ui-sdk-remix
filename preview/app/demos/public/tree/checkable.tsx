import { clientEntry, type Handle, type RemixNode } from "remix/component"
import { tree, treeFromPaths, type TreeItemData } from "ui-sdk-remix/tree"

// Items from paths: each folder becomes a branch. Checking a folder checks
// everything in it, and a folder shows mixed while only part of it is checked.
const paths = [
  "photos/2024/beach.jpg",
  "photos/2024/mountains.jpg",
  "photos/2025/city.jpg",
  "documents/taxes.pdf",
  "documents/lease.pdf",
  "notes.txt",
]

/** The items the paths make, each with its checkbox beside its label. */
function renderItems(items: TreeItemData[]): RemixNode {
  return items.map((item) => (
    <tree.ItemContext key={item.value} value={item.value} branch={item.children !== undefined}>
      <div mix={tree.item()}>
        <span mix={tree.checkbox()} />
        <span mix={tree.label()}>{item.label}</span>
        {item.children && <div mix={tree.group()}>{renderItems(item.children)}</div>}
      </div>
    </tree.ItemContext>
  ))
}

export const TreeCheckable = clientEntry(import.meta.url, function TreeCheckable(handle: Handle) {
  let checked = ["photos/2024/beach.jpg", "notes.txt"]

  return () => (
    <div>
      <tree.Context
        paths={paths}
        checkable
        defaultExpanded={["photos", "photos/2024"]}
        checked={checked}
        onCheckedChange={(next) => {
          checked = next
          handle.update()
        }}
      >
        <div aria-label="Files to back up" mix={tree.root()}>
          {renderItems(treeFromPaths(paths))}
        </div>
      </tree.Context>
      <p>
        Backing up {checked.length} {checked.length === 1 ? "file" : "files"}
      </p>
    </div>
  )
})
