import { describe, expect, test } from "bun:test"
import type { RemixNode } from "remix/component"
import { renderToString } from "remix/component/server"
import { AlertDialog, AlertDialogTrigger } from "../../src/alert-dialog.ts"
import { Dialog, DialogContent, DialogShortcut, DialogTitle, DialogTrigger } from "../../src/dialog.ts"
import { Drawer, DrawerContent, DrawerShortcut, DrawerTitle, DrawerTrigger } from "../../src/drawer.ts"
import { HoverCard, HoverCardContent, HoverCardTrigger } from "../../src/hover-card.ts"
import {
  Menu,
  MenuCheckboxItem,
  MenuContent,
  MenuGroup,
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
} from "../../src/menu.tsx"
import { Menubar } from "../../src/menubar.tsx"
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "../../src/navigation-menu.ts"
import { Popover, PopoverShortcut, PopoverTrigger } from "../../src/popover.ts"
import { Toolbar, ToolbarButton, ToolbarGroup, ToolbarLink, ToolbarSeparator } from "../../src/toolbar.tsx"
import { Tooltip, TooltipContent, TooltipShortcut, TooltipTrigger } from "../../src/tooltip.ts"

const html = (node: RemixNode) => renderToString(node)

/** The opening tag of the first element with this `data-slot`. */
const tag = (markup: string, slot: string) =>
  markup.match(new RegExp(`<[a-z0-9]+ [^>]*data-slot="${slot}"[^>]*>`))?.[0] ?? ""

describe("menus on the server", () => {
  test("an open Menu renders its items, checkable items and groups", async () => {
    const markup = await html(
      <Menu defaultOpen>
        <MenuTrigger>Edit</MenuTrigger>
        <MenuContent>
          <MenuItem shortcut="Mod+C">Copy</MenuItem>
          <MenuSeparator />
          <MenuCheckboxItem value="ruler" defaultChecked>
            <MenuItemIndicator>✓</MenuItemIndicator>
            Ruler
          </MenuCheckboxItem>
          <MenuRadioGroup defaultValue="small">
            <MenuGroupLabel>Size</MenuGroupLabel>
            <MenuRadioItem value="small">Small</MenuRadioItem>
            <MenuRadioItem value="large">Large</MenuRadioItem>
          </MenuRadioGroup>
          <MenuGroup>
            <MenuGroupLabel>More</MenuGroupLabel>
            <MenuSub>
              <MenuSubTrigger>Share</MenuSubTrigger>
              <MenuSubContent>
                <MenuItem>Email</MenuItem>
              </MenuSubContent>
            </MenuSub>
          </MenuGroup>
        </MenuContent>
      </Menu>,
    )
    const trigger = tag(markup, "menu-trigger")
    expect(trigger).toContain('aria-haspopup="menu"')
    expect(trigger).toContain('aria-expanded="true"')
    const contentId = tag(markup, "menu-content").match(/id="([^"]+)"/)?.[1]
    expect(trigger).toContain(`aria-controls="${contentId}"`)
    expect(tag(markup, "menu-content")).toContain('role="menu"')
    expect(tag(markup, "menu-item")).toContain('aria-keyshortcuts="Control+C"')
    expect(markup).toContain('data-slot="menu-shortcut"')
    expect(tag(markup, "menu-checkbox-item")).toContain('aria-checked="true"')
    expect(markup).toContain('data-slot="menu-item-indicator"')
    expect(markup).toMatch(/role="menuitemradio"[^>]*aria-checked="true"[^>]*>Small</)
    expect(markup).toMatch(/role="menuitemradio"[^>]*aria-checked="false"[^>]*>Large</)
    expect(markup).toMatch(/role="menuitem"[^>]*aria-haspopup="menu"[^>]*>Share</)
    expect(markup).not.toContain("Email")
  })

  test("a Menu renders its items data when no content is placed", async () => {
    const markup = await html(
      <Menu defaultOpen items={["Cut", { type: "separator" }, { value: "paste", label: "Paste" }]}>
        <MenuTrigger>Data</MenuTrigger>
      </Menu>,
    )
    expect(markup).toMatch(/role="menuitem"[^>]*>Cut</)
    expect(markup).toContain('data-slot="menu-separator"')
    expect(markup).toMatch(/role="menuitem"[^>]*>Paste</)
  })

  test("a closed Menu renders only its trigger", async () => {
    const markup = await html(
      <Menu>
        <MenuTrigger>Edit</MenuTrigger>
        <MenuContent>
          <MenuItem>Copy</MenuItem>
        </MenuContent>
      </Menu>,
    )
    expect(tag(markup, "menu-trigger")).toContain('aria-expanded="false"')
    expect(markup).not.toContain("Copy")
  })

  test("Menubar makes its menus' triggers menuitems with one tab stop", async () => {
    const markup = await html(
      <Menubar aria-label="App">
        <Menu>
          <MenuTrigger>File</MenuTrigger>
        </Menu>
        <Menu>
          <MenuTrigger>Edit</MenuTrigger>
        </Menu>
      </Menubar>,
    )
    expect(tag(markup, "menubar")).toContain('role="menubar"')
    expect(markup).toMatch(/role="menuitem"[^>]*tabindex="0"[^>]*>File</)
    expect(markup).toMatch(/role="menuitem"[^>]*tabindex="-1"[^>]*>Edit</)
  })

  test("Toolbar renders a roving tab stop and disabled groups", async () => {
    const markup = await html(
      <Toolbar aria-label="Format">
        <ToolbarButton>Bold</ToolbarButton>
        <ToolbarSeparator />
        <ToolbarGroup disabled>
          <ToolbarButton>Italic</ToolbarButton>
        </ToolbarGroup>
        <ToolbarLink href="/help">Help</ToolbarLink>
      </Toolbar>,
    )
    expect(tag(markup, "toolbar")).toContain('role="toolbar"')
    expect(markup).toMatch(/tabindex="0"[^>]*>Bold</)
    expect(markup).toMatch(/aria-disabled="true"[^>]*>Italic</)
    expect(tag(markup, "toolbar-link")).toContain('tabindex="-1"')
  })

  test("NavigationMenu renders a nav of items, triggers and links", async () => {
    const markup = await html(
      <NavigationMenu aria-label="Main">
        <NavigationMenuList>
          <NavigationMenuItem>
            <NavigationMenuTrigger>Products</NavigationMenuTrigger>
            <NavigationMenuContent>
              <NavigationMenuLink href="/a">A</NavigationMenuLink>
            </NavigationMenuContent>
          </NavigationMenuItem>
          <NavigationMenuItem>
            <NavigationMenuLink href="/b">B</NavigationMenuLink>
          </NavigationMenuItem>
        </NavigationMenuList>
      </NavigationMenu>,
    )
    expect(tag(markup, "navigation-menu")).toMatch(/^<nav/)
    expect(tag(markup, "navigation-menu-list")).toMatch(/^<ul/)
    expect(tag(markup, "navigation-menu-item")).toMatch(/^<li/)
    expect(tag(markup, "navigation-menu-trigger")).toContain('aria-expanded="false"')
    expect(markup).not.toContain(">A</a>")
  })

  test("HoverCard and Drawer render their triggers", async () => {
    const markup = await html(
      <div>
        <HoverCard>
          <HoverCardTrigger href="/ada">Ada</HoverCardTrigger>
          <HoverCardContent>Card</HoverCardContent>
        </HoverCard>
        <Drawer>
          <DrawerTrigger>Open drawer</DrawerTrigger>
          <DrawerContent>
            <DrawerTitle>Drawer</DrawerTitle>
          </DrawerContent>
        </Drawer>
      </div>,
    )
    expect(tag(markup, "hover-card-trigger")).toMatch(/^<a href="\/ada"/)
    expect(markup).not.toContain("Card")
    expect(tag(markup, "drawer-trigger")).toContain('aria-haspopup="dialog"')
  })

  test("shortcut parts show their trigger's shortcut", async () => {
    const markup = await html(
      <div>
        <Dialog>
          <DialogTrigger shortcut="Mod+K">
            Search <DialogShortcut data-testid="dialog-keys" />
          </DialogTrigger>
          <DialogContent>
            <DialogTitle>Search</DialogTitle>
          </DialogContent>
        </Dialog>
        <Popover>
          <PopoverTrigger shortcut="Mod+P">
            Palette <PopoverShortcut />
          </PopoverTrigger>
        </Popover>
        <Drawer>
          <DrawerTrigger shortcut="Mod+J">
            Drawer <DrawerShortcut />
          </DrawerTrigger>
        </Drawer>
        <Tooltip shortcut="Mod+B">
          <TooltipTrigger>Bold</TooltipTrigger>
          <TooltipContent>
            Bold <TooltipShortcut />
          </TooltipContent>
        </Tooltip>
        <AlertDialog>
          <AlertDialogTrigger>Delete</AlertDialogTrigger>
        </AlertDialog>
      </div>,
    )
    expect(tag(markup, "dialog-trigger")).toContain('aria-keyshortcuts="Control+K"')
    expect(markup).toMatch(/data-slot="dialog-shortcut"[^>]*>[^<]*Ctrl\+K/)
    expect(markup).toMatch(/data-slot="popover-shortcut"[^>]*>[^<]*Ctrl\+P/)
    expect(markup).toMatch(/data-slot="drawer-shortcut"[^>]*>[^<]*Ctrl\+J/)
    expect(markup).toMatch(/data-slot="tooltip-shortcut"[^>]*>[^<]*Ctrl\+B/)
    expect(markup).toContain('data-slot="alert-dialog-trigger"')
  })
})
