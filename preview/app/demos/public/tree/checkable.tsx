import { clientEntry, type Handle } from "remix/component"
import { Tree } from "ui-sdk-remix/tree"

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

export const TreeCheckable = clientEntry(import.meta.url, function TreeCheckable(handle: Handle) {
  let checked = ["photos/2024/beach.jpg", "notes.txt"]

  return () => (
    <div>
      <Tree
        aria-label="Files to back up"
        paths={paths}
        checkable
        defaultExpanded={["photos", "photos/2024"]}
        checked={checked}
        onCheckedChange={(next) => {
          checked = next
          handle.update()
        }}
      />
      <p>
        Backing up {checked.length} {checked.length === 1 ? "file" : "files"}
      </p>
    </div>
  )
})
