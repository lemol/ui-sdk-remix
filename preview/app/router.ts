import { render } from "remix/middleware/render"
import { createRouter, type RouterContext } from "remix/router"
import componentsController, { nativeController } from "./actions/components/controller.tsx"
import controller from "./actions/controller.tsx"
import { NotFoundPage } from "./actions/not-found.tsx"
import { assets } from "./assets.ts"
import { routes } from "./routes.ts"

export const router = createRouter({
  middleware: [render({ assets })],
  async defaultHandler(context) {
    return context.render(await NotFoundPage(), { status: 404 })
  },
})

export type AppContext = RouterContext<typeof router>

declare module "remix" {
  interface RouterTypes {
    context: AppContext
  }
}

router.map(routes, controller)
router.map(routes.components, componentsController)
router.map(routes.native, nativeController)
