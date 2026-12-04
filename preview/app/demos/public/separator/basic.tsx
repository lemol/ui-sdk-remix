import { clientEntry } from "remix/component"
import { Separator } from "ui-sdk-remix/separator"

export const SeparatorDemo = clientEntry(import.meta.url, function SeparatorDemo() {
  return () => (
    <div style={{ display: "flex", flexDirection: "column", gap: "1rem", width: "min(100%, 20rem)" }}>
      <div>
        <h4 style={{ margin: 0 }}>UI SDK for Remix</h4>
        <p style={{ margin: 0 }}>Accessible, unstyled components for Remix 3.</p>
      </div>
      <Separator />
      <nav aria-label="Project links" style={{ display: "flex", gap: "1rem" }}>
        <a href="#docs">Docs</a>
        <Separator orientation="vertical" />
        <a href="#source">Source</a>
        <Separator orientation="vertical" />
        <a href="#changelog">Changelog</a>
      </nav>
    </div>
  )
})
