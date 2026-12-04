import { clientEntry, type Handle } from "remix/component"
import { resizable } from "ui-sdk-remix/resizable"

export const ResizableCollapsible = clientEntry(import.meta.url, function ResizableCollapsible(handle: Handle) {
  let layout: number[] = [70, 30]
  return () => (
    <div style={{ display: "grid", gap: "0.75rem", width: "100%" }}>
      <resizable.Context
        orientation="vertical"
        onLayoutChange={(next) => {
          layout = next
          handle.update()
        }}
      >
        <div style={{ height: "18rem" }} mix={resizable.root()}>
          <div aria-label="Editor" mix={resizable.panel({ minSize: 30 })}>
            <p>Editor</p>
            <p>Press Enter on the handle, or double-click it, to fold the terminal away.</p>
          </div>
          <div aria-label="Resize terminal" mix={resizable.handle()} />
          <div aria-label="Terminal" mix={resizable.panel({ defaultSize: 30, minSize: 20, collapsible: true })}>
            <p>Terminal</p>
            <pre>$ bun run preview</pre>
          </div>
        </div>
      </resizable.Context>
      <output>Layout: {layout.map((size) => `${Math.round(size)}%`).join(" / ")}</output>
    </div>
  )
})
