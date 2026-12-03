import { Drawer, DrawerClose, DrawerContent, DrawerTitle, DrawerTrigger } from "../../../src/drawer.ts"
import { HoverCard, HoverCardContent, HoverCardTrigger } from "../../../src/hover-card.ts"
import {
  Menu,
  MenuCheckboxItem,
  MenuContent,
  MenuGroupLabel,
  MenuItem,
  MenuItemIndicator,
  MenuRadioGroup,
  MenuRadioItem,
  MenuSeparator,
  MenuSub,
  MenuSubContent,
  MenuSubTrigger,
  MenuTrigger,
} from "../../../src/menu.tsx"
import { Menubar } from "../../../src/menubar.tsx"
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "../../../src/navigation-menu.ts"
import { Toggle } from "../../../src/toggle.tsx"
import { Toolbar, ToolbarButton, ToolbarGroup, ToolbarSeparator } from "../../../src/toolbar.tsx"
import { log, mount } from "./mount.tsx"

function App() {
  return () => (
    <main>
      <section data-testid="menu">
        <Menu onAction={(value) => log(`action:${String(value)}`)}>
          <MenuTrigger>Edit</MenuTrigger>
          <MenuContent>
            <MenuItem value="copy" onSelect={() => log("select:copy")}>
              Copy
            </MenuItem>
            <MenuItem value="paste" disabled>
              Paste
            </MenuItem>
            <MenuItem value="delete">Delete</MenuItem>
            <MenuSeparator />
            <MenuCheckboxItem
              value="ruler"
              closeOnSelect={false}
              onCheckedChange={(checked) => log(`ruler:${checked}`)}
            >
              <MenuItemIndicator>✓</MenuItemIndicator>
              Ruler
            </MenuCheckboxItem>
            <MenuRadioGroup
              name="size"
              defaultValue="small"
              onValueChange={(value) => log(`size:${value}`)}
            >
              <MenuGroupLabel>Size</MenuGroupLabel>
              <MenuRadioItem value="small" closeOnSelect={false}>
                Small
              </MenuRadioItem>
              <MenuRadioItem value="large" closeOnSelect={false}>
                Large
              </MenuRadioItem>
            </MenuRadioGroup>
            <MenuSub>
              <MenuSubTrigger>Share</MenuSubTrigger>
              <MenuSubContent>
                <MenuItem value="email">Email</MenuItem>
                <MenuItem value="link">Copy link</MenuItem>
              </MenuSubContent>
            </MenuSub>
          </MenuContent>
        </Menu>
      </section>

      <section data-testid="data-menu">
        <Menu items={["Archive", { type: "separator" }, { value: "spam", label: "Report spam" }]} onAction={(value) => log(`data:${String(value)}`)}>
          <MenuTrigger>Data menu</MenuTrigger>
        </Menu>
      </section>

      <section data-testid="menubar">
        <Menubar aria-label="App">
          <Menu>
            <MenuTrigger>File</MenuTrigger>
            <MenuContent>
              <MenuItem value="new">New</MenuItem>
              <MenuItem value="open">Open</MenuItem>
            </MenuContent>
          </Menu>
          <Menu>
            <MenuTrigger>View</MenuTrigger>
            <MenuContent>
              <MenuItem value="zoom">Zoom</MenuItem>
            </MenuContent>
          </Menu>
        </Menubar>
      </section>

      <section data-testid="toolbar">
        <Toolbar aria-label="Format">
          <ToolbarButton>Bold</ToolbarButton>
          <ToolbarButton>Italic</ToolbarButton>
          <ToolbarSeparator />
          <ToolbarGroup>
            <ToolbarButton>Left</ToolbarButton>
            <ToolbarButton>Right</ToolbarButton>
          </ToolbarGroup>
          <Toggle>Pin</Toggle>
        </Toolbar>
      </section>

      <section data-testid="navigation">
        <NavigationMenu aria-label="Main" delay={0} closeDelay={0}>
          <NavigationMenuList>
            <NavigationMenuItem value="products">
              <NavigationMenuTrigger>Products</NavigationMenuTrigger>
              <NavigationMenuContent>
                <NavigationMenuLink href="#analytics">Analytics</NavigationMenuLink>
                <NavigationMenuLink href="#billing">Billing</NavigationMenuLink>
              </NavigationMenuContent>
            </NavigationMenuItem>
            <NavigationMenuItem value="company">
              <NavigationMenuTrigger>Company</NavigationMenuTrigger>
              <NavigationMenuContent>
                <NavigationMenuLink href="#about">About</NavigationMenuLink>
              </NavigationMenuContent>
            </NavigationMenuItem>
          </NavigationMenuList>
        </NavigationMenu>
      </section>

      <section data-testid="hover-card">
        <button>Before card</button>
        <HoverCard delay={0} closeDelay={0}>
          <HoverCardTrigger href="#ada">@ada</HoverCardTrigger>
          <HoverCardContent>Ada Lovelace</HoverCardContent>
        </HoverCard>
      </section>

      <section data-testid="drawer">
        <Drawer onOpenChange={(open) => log(`drawer:${open}`)}>
          <DrawerTrigger>Open drawer</DrawerTrigger>
          <DrawerContent>
            <DrawerTitle>Settings</DrawerTitle>
            <DrawerClose>Done</DrawerClose>
          </DrawerContent>
        </Drawer>
      </section>
    </main>
  )
}

mount(<App />)
