import { clientEntry } from "remix/component"
import { Separator } from "ui-sdk-remix/separator"

export const SeparatorDemo = clientEntry(import.meta.url, function SeparatorDemo() {
  return () => (
    <div class="separator-card">
      <div>
        <h4 class="separator-title">UI SDK for Remix</h4>
        <p class="separator-text">Accessible, unstyled components for Remix 3.</p>
      </div>
      <Separator class="separator" />
      <nav class="separator-links" aria-label="Project links">
        <a href="#docs">Docs</a>
        <Separator class="separator" orientation="vertical" />
        <a href="#source">Source</a>
        <Separator class="separator" orientation="vertical" />
        <a href="#changelog">Changelog</a>
      </nav>
    </div>
  )
})
