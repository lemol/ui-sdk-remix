import { run } from "remix/component"

/**
 * Starts the browser runtime: it hydrates each demo, the search and the
 * theme switch, which are client entries, and enhances links into client
 * navigations.
 */
const app = run({
  async loadModule(moduleUrl, exportName) {
    const module = await import(moduleUrl)
    const Component = module[exportName]
    if (typeof Component !== "function") {
      throw new Error(`Unknown component: ${moduleUrl}#${exportName}`)
    }
    return Component
  },
})

app.addEventListener("error", (event) => {
  console.error("Component error:", (event as ErrorEvent).error)
})

await app.ready()
document.documentElement.dataset.hydrated = ""

if (import.meta.hot) {
  import.meta.hot.on("server:update", async () => {
    await app.frames.top.reload()
  })
}
