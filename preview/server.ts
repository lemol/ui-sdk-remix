import { router } from "./app/router.ts"

/**
 * The preview app's entry: Bun accepts a Fetch handler, so it calls the
 * router directly, without Remix's Node adapter.
 */
const server = Bun.serve({
  port: Number(process.env.PORT ?? 44100),
  // The first request compiles the page's modules, which can take a while.
  idleTimeout: 120,
  fetch: (request) => router.fetch(request),
})

console.log(`UI SDK for Remix: http://localhost:${server.port}/components`)

if (process.env.REMIX_BUN_HMR === "1") {
  (await import("remix/bun-hmr/runtime")).emitServerReady()
}
