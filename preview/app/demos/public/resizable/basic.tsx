import { clientEntry } from "remix/component"
import { Resizable, ResizableHandle, ResizablePanel } from "ui-sdk-remix/resizable"

export const ResizableDemo = clientEntry(import.meta.url, function ResizableDemo() {
  return () => (
    <Resizable class="resizable">
      <ResizablePanel class="resizable-panel" defaultSize={24} minSize={15} aria-label="Files">
        <p class="resizable-heading">Files</p>
        <ul class="resizable-files">
          <li>routes.ts</li>
          <li>router.ts</li>
          <li data-active="">controller.tsx</li>
          <li>document.tsx</li>
        </ul>
      </ResizablePanel>
      <ResizableHandle class="resizable-handle" aria-label="Resize files" />
      <ResizablePanel class="resizable-panel" minSize={30} aria-label="Editor">
        <p class="resizable-heading">controller.tsx</p>
        <pre class="resizable-code">{`export default createController(routes, {
  actions: {
    home(context) {
      return context.render(<Home />)
    },
  },
})`}</pre>
      </ResizablePanel>
      <ResizableHandle class="resizable-handle" aria-label="Resize preview" />
      <ResizablePanel class="resizable-panel" defaultSize={28} minSize={15} aria-label="Preview">
        <p class="resizable-heading">Preview</p>
        <p class="resizable-muted">Drag a handle, or focus it and use the arrow keys.</p>
      </ResizablePanel>
    </Resizable>
  )
})
