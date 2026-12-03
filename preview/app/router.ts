import { render } from "remix/middleware/render"
import { createRouter, type RouterContext } from "remix/router"
import componentsController from "./actions/components/controller.tsx"
import controller from "./actions/controller.tsx"
import { assets } from "./assets.ts"
import { routes } from "./routes.ts"

export const router = createRouter({
  middleware: [render({ assets })],
})

export type AppContext = RouterContext<typeof router>

declare module "remix" {
  interface RouterTypes {
    context: AppContext
  }
}

router.map(routes, controller)
router.map(routes.components, componentsController)
