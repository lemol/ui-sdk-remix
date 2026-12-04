import { NavigationMenuMixins } from "../../demos/public/navigation-menu/mixins.tsx"
import { NavigationMenuDemo } from "../../demos/public/navigation-menu/basic.tsx"
import { defineDoc } from "../types.ts"

export default defineDoc({
  examples: [
    { title: "Basic", component: NavigationMenuDemo, file: "navigation-menu/basic.tsx" },
    {
      title: "Without a viewport",
      description:
        "Each `navigationMenu.content()` stays in its item and opens in the top layer. `navigationMenu.ItemContext` shares each item's `value` with its trigger and content, `navigationMenu.onValueChange()` reports which one is open, and `link({ current: true })` marks this page.",
      component: NavigationMenuMixins,
      file: "navigation-menu/mixins.tsx",
    },
  ],
  composition: `<NavigationMenu>
  <NavigationMenuList>
    <NavigationMenuItem>
      <NavigationMenuTrigger />
      <NavigationMenuContent>
        <NavigationMenuLink />
      </NavigationMenuContent>
    </NavigationMenuItem>
    <NavigationMenuIndicator />
  </NavigationMenuList>
  <NavigationMenuViewport />
</NavigationMenu>`,
  keyboard: [
    ["Enter Space", "Opens or closes the focused trigger's panel."],
    ["ArrowRight ArrowLeft", "Moves between the triggers and links."],
    ["Tab", "Moves into the open panel's links."],
    ["Escape", "Closes the panel and returns focus to its trigger."],
  ],
  notes:
    "With `navigationMenu.viewport()`, write every item's `navigationMenu.content({ value })` inside it: only the open one shows, so one box resizes between panels.",
})
