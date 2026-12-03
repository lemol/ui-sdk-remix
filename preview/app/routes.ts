import { get, route } from "remix/routes"

export const routes = route({
  assets: get("/assets/*path"),
  home: get("/"),
  components: {
    index: get("/components"),
    show: get("/components/:name"),
  },
})
