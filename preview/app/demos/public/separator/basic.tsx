import { clientEntry } from "remix/component"
import { separator } from "ui-sdk-remix/separator"

/** A vertical line between two links: one `separator.Context` per line. */
function Divider() {
  return () => (
    <separator.Context orientation="vertical">
      <div mix={separator.root()} />
    </separator.Context>
  )
}

export const SeparatorDemo = clientEntry(import.meta.url, function SeparatorDemo() {
  return () => (
    <div style={{ display: "flex", flexDirection: "column", gap: "1rem", width: "min(100%, 20rem)" }}>
      <div>
        <h4 style={{ margin: 0 }}>UI SDK for Remix</h4>
        <p style={{ margin: 0 }}>Accessible, unstyled components for Remix 3.</p>
      </div>
      <separator.Context>
        <div mix={separator.root()} />
      </separator.Context>
      <nav aria-label="Project links" style={{ display: "flex", gap: "1rem" }}>
        <a href="#docs">Docs</a>
        <Divider />
        <a href="#source">Source</a>
        <Divider />
        <a href="#changelog">Changelog</a>
      </nav>
    </div>
  )
})
