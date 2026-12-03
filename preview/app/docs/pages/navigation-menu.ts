import { NavigationMenuDemo } from "../../demos/public/navigation-menu/basic.tsx"
import { defineDoc } from "../types.ts"

export default defineDoc({
  styles: "navigation-menu/navigation-menu.css",
  examples: [{ title: "Basic", component: NavigationMenuDemo, file: "navigation-menu/basic.tsx" }],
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
    "With a NavigationMenuViewport, the open panel renders inside it, so one box resizes between panels. Remix has no portals, so this package moves the panel with its own Portal component, keeping its context.",
})
