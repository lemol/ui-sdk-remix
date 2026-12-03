import { run } from "remix/component"

declare global {
  var __UI_SDK_STRICT__: boolean | undefined
}
globalThis.__UI_SDK_STRICT__ = true

// The browser side of the island page: hydrates every client entry the server rendered.
const app = run({
  async loadModule(moduleUrl, exportName) {
    const module = await import(moduleUrl)
    return module[exportName]
  },
})
app.addEventListener("error", (event) => console.error(String((event as ErrorEvent).error ?? event)))
await app.ready()
document.body.setAttribute("data-ready", "")
