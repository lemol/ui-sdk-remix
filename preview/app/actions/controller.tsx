import { redirect } from "remix/response/redirect"
import { createController } from "remix/router"
import { assets } from "../assets.ts"
import { routes } from "../routes.ts"

export default createController(routes, {
  actions: {
    async assets(context) {
      return (await assets.fetch(context.request)) ?? new Response("Not Found", { status: 404 })
    },
    home() {
      return redirect(routes.components.index.href(), 302)
    },
  },
})
