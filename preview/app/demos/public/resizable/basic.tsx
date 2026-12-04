import { clientEntry } from "remix/component"
import { Resizable, ResizableHandle, ResizablePanel } from "ui-sdk-remix/resizable"

export const ResizableDemo = clientEntry(import.meta.url, function ResizableDemo() {
  return () => (
    <Resizable>
      <ResizablePanel defaultSize={24} minSize={15} aria-label="Files">
        <p>Files</p>
        <ul>
          <li>routes.ts</li>
          <li>router.ts</li>
          <li data-active="">controller.tsx</li>
          <li>document.tsx</li>
        </ul>
      </ResizablePanel>
      <ResizableHandle aria-label="Resize files" />
      <ResizablePanel minSize={30} aria-label="Editor">
        <p>controller.tsx</p>
        <pre>{`export default createController(routes, {
  actions: {
    home(context) {
      return context.render(<Home />)
    },
  },
})`}</pre>
      </ResizablePanel>
      <ResizableHandle aria-label="Resize preview" />
      <ResizablePanel defaultSize={28} minSize={15} aria-label="Preview">
        <p>Preview</p>
        <p>Drag a handle, or focus it and use the arrow keys.</p>
      </ResizablePanel>
    </Resizable>
  )
})
