import { clientEntry, type Handle } from "remix/component"
import { Resizable, ResizableHandle, ResizablePanel } from "ui-sdk-remix/resizable"

export const ResizableCollapsible = clientEntry(import.meta.url, function ResizableCollapsible(handle: Handle) {
  let layout: number[] = [70, 30]
  return () => (
    <div style={{ display: "grid", gap: "0.75rem", width: "100%" }}>
      <Resizable
        orientation="vertical"
        style={{ height: "18rem" }}
        onLayoutChange={(next) => {
          layout = next
          handle.update()
        }}
      >
        <ResizablePanel minSize={30} aria-label="Editor">
          <p>Editor</p>
          <p>Press Enter on the handle, or double-click it, to fold the terminal away.</p>
        </ResizablePanel>
        <ResizableHandle aria-label="Resize terminal" />
        <ResizablePanel defaultSize={30} minSize={20} collapsible aria-label="Terminal">
          <p>Terminal</p>
          <pre>$ bun run preview</pre>
        </ResizablePanel>
      </Resizable>
      <output>Layout: {layout.map((size) => `${Math.round(size)}%`).join(" / ")}</output>
    </div>
  )
})
