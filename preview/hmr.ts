import { run } from "remix/bun-hmr"

run("./preview/server.ts", {
  transforms: ["remix/component-hmr/bun-hmr"],
})
