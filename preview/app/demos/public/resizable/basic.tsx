import { clientEntry } from "remix/component"
import { resizable } from "ui-sdk-remix/resizable"

export const ResizableDemo = clientEntry(import.meta.url, function ResizableDemo() {
  return () => (
    <resizable.Context>
      <div mix={resizable.root()}>
        <div aria-label="Files" mix={resizable.panel({ defaultSize: 24, minSize: 15 })}>
          <p>Files</p>
          <ul>
            <li>routes.ts</li>
            <li>router.ts</li>
            <li data-active="">controller.tsx</li>
            <li>document.tsx</li>
          </ul>
        </div>
        <div aria-label="Resize files" mix={resizable.handle()} />
        <div aria-label="Editor" mix={resizable.panel({ minSize: 30 })}>
          <p>controller.tsx</p>
          <pre>{`export default createController(routes, {
  actions: {
    home(context) {
      return context.render(<Home />)
    },
  },
})`}</pre>
        </div>
        <div aria-label="Resize preview" mix={resizable.handle()} />
        <div aria-label="Preview" mix={resizable.panel({ defaultSize: 28, minSize: 15 })}>
          <p>Preview</p>
          <p>Drag a handle, or focus it and use the arrow keys.</p>
        </div>
      </div>
    </resizable.Context>
  )
})
