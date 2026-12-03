import { createRoot, type RemixNode } from "remix/component"

declare global {
  var __UI_SDK_STRICT__: boolean | undefined
  var fixtureLog: string[]
}

globalThis.__UI_SDK_STRICT__ = true
globalThis.fixtureLog = []

/** Records an entry tests read back with `page.evaluate(() => fixtureLog)`. */
export const log = (entry: string) => {
  globalThis.fixtureLog.push(entry)
}

/** Renders a fixture page into `#app` and marks it ready for the harness. */
export function mount(node: RemixNode): void {
  const container = document.getElementById("app")!
  const root = createRoot(container)
  root.addEventListener("error", (event) => log(`root-error:${String((event as ErrorEvent).error ?? event)}`))
  root.render(node)
  root.flush()
  container.setAttribute("data-ready", "")
}
