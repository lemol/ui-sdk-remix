import { clientEntry, type Handle } from "remix/component"
import { Resizable, ResizableHandle, ResizablePanel } from "ui-sdk-remix/resizable"

export const ResizableCollapsible = clientEntry(import.meta.url, function ResizableCollapsible(handle: Handle) {
  let layout: number[] = [70, 30]
  return () => (
    <div class="resizable-wrap">
      <Resizable
        class="resizable resizable-vertical"
        orientation="vertical"
        onLayoutChange={(next) => {
          layout = next
          handle.update()
        }}
      >
        <ResizablePanel class="resizable-panel" minSize={30} aria-label="Editor">
          <p class="resizable-heading">Editor</p>
          <p class="resizable-muted">Press Enter on the handle, or double-click it, to fold the terminal away.</p>
        </ResizablePanel>
        <ResizableHandle class="resizable-handle" aria-label="Resize terminal" />
        <ResizablePanel class="resizable-panel resizable-terminal" defaultSize={30} minSize={20} collapsible aria-label="Terminal">
          <p class="resizable-heading">Terminal</p>
          <pre class="resizable-code">$ bun run preview</pre>
        </ResizablePanel>
      </Resizable>
      <output class="resizable-layout">Layout: {layout.map((size) => `${Math.round(size)}%`).join(" / ")}</output>
    </div>
  )
})
