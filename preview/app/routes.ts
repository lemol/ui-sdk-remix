import { get, route } from "remix/routes"

export const routes = route({
  assets: get("/assets/*path"),
  home: get("/"),
  components: {
    index: get("/components"),
    show: get("/components/:name"),
  },
  // The same pages, with each component's native entry where it has one.
  native: {
    index: get("/native"),
    show: get("/native/:name"),
  },
})
