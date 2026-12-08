import { Portal, type Handle } from "remix/component"
import { Dialog, DialogClose, DialogContent, DialogTitle, DialogTrigger } from "../../../src/dialog.ts"
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
  NavigationMenuViewport,
} from "../../../src/navigation-menu.ts"
import {
  NumberInput,
  NumberInputControl,
  NumberInputGroup,
  NumberInputScrubArea,
  NumberInputScrubAreaCursor,
} from "../../../src/number-input.tsx"
import {
  Combobox,
  ComboboxContent,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
  ComboboxTrigger,
} from "../../../src/combobox.tsx"
import { Menu, MenuContent, MenuItem, MenuTrigger } from "../../../src/menu.tsx"
import { popover, Popover, PopoverClose, PopoverContent, PopoverTitle, PopoverTrigger } from "../../../src/popover.ts"
import { Select, SelectContent, SelectItem, SelectTrigger } from "../../../src/select.tsx"
import { log, mount } from "./mount.tsx"

// Hosts outside the app's root, which popups render into.
const host = document.createElement("div")
host.id = "portal-host"
const dialogHost = document.createElement("div")
dialogHost.id = "dialog-host"
const mixinHost = document.createElement("div")
mixinHost.id = "mixin-host"
// Containers Remix's `Portal` doesn't take: a shadow root, and another document's element.
const shadowHost = document.createElement("div")
shadowHost.id = "shadow-host"
const shadow = shadowHost.attachShadow({ mode: "open" })
const frame = document.createElement("iframe")
frame.id = "frame-host"
document.body.append(host, dialogHost, mixinHost, shadowHost, frame)
const framed = frame.contentDocument!.body

function App(handle: Handle) {
  let picked = ""
  return () => (
    <main>
      <Popover container={host}>
        <PopoverTrigger>Open popover</PopoverTrigger>
        <PopoverContent>
          <PopoverTitle>Ported</PopoverTitle>
          <PopoverClose>Close popover</PopoverClose>
        </PopoverContent>
      </Popover>

      {/* With mixins, the app writes the portal around the content's element. */}
      <popover.Context>
        <button mix={popover.trigger()}>Open mixin popover</button>
        <Portal container={mixinHost}>
          <div mix={popover.content()}>
            <h2 mix={popover.title()}>Mixed in</h2>
            <button mix={popover.close()}>Close mixin popover</button>
          </div>
        </Portal>
      </popover.Context>

      <Popover container={shadow}>
        <PopoverTrigger>Open shadow popover</PopoverTrigger>
        <PopoverContent>
          <PopoverTitle>In shadow</PopoverTitle>
          <PopoverClose>Close shadow popover</PopoverClose>
        </PopoverContent>
      </Popover>

      <Popover container={framed}>
        <PopoverTrigger>Open framed popover</PopoverTrigger>
        <PopoverContent>
          <PopoverTitle>Framed</PopoverTitle>
          <PopoverClose>Close framed popover</PopoverClose>
        </PopoverContent>
      </Popover>

      <Menu container={host}>
        <MenuTrigger>Actions</MenuTrigger>
        <MenuContent>
          <MenuItem onSelect={() => log("menu:copy")}>Copy</MenuItem>
          <MenuItem>Paste</MenuItem>
        </MenuContent>
      </Menu>

      <Select
        container={host}
        onValueChange={(value) => {
          picked = String(value)
          handle.update()
        }}
      >
        <SelectTrigger aria-label="Fruit" />
        <SelectContent>
          <SelectItem value="apple">Apple</SelectItem>
          <SelectItem value="pear">Pear</SelectItem>
        </SelectContent>
      </Select>
      <output data-testid="picked">{picked}</output>

      <NavigationMenu aria-label="Site" delay={0} closeDelay={0}>
        <NavigationMenuList>
          <NavigationMenuItem value="docs">
            <NavigationMenuTrigger>Docs</NavigationMenuTrigger>
            <NavigationMenuContent>
              <NavigationMenuLink href="#guides">Guides</NavigationMenuLink>
            </NavigationMenuContent>
          </NavigationMenuItem>
          <NavigationMenuItem value="blog">
            <NavigationMenuTrigger>Blog</NavigationMenuTrigger>
            <NavigationMenuContent>
              <NavigationMenuLink href="#posts">Posts</NavigationMenuLink>
            </NavigationMenuContent>
          </NavigationMenuItem>
        </NavigationMenuList>
        <NavigationMenuViewport data-testid="nav-viewport" />
      </NavigationMenu>

      <NumberInput defaultValue={10}>
        <NumberInputScrubArea data-testid="scrub">
          Amount
          <NumberInputScrubAreaCursor data-testid="scrub-cursor">↔</NumberInputScrubAreaCursor>
        </NumberInputScrubArea>
        <NumberInputGroup>
          <NumberInputControl aria-label="Amount" />
        </NumberInputGroup>
      </NumberInput>

      <Combobox presentation="sheet" name="city">
        <ComboboxInput aria-label="City" data-testid="city-input" />
        <ComboboxTrigger aria-label="Show cities">▾</ComboboxTrigger>
        <ComboboxContent data-testid="city-sheet">
          <ComboboxList>
            <ComboboxItem value="lisbon">Lisbon</ComboboxItem>
            <ComboboxItem value="luanda">Luanda</ComboboxItem>
          </ComboboxList>
        </ComboboxContent>
      </Combobox>

      <Dialog>
        <DialogTrigger>Open dialog</DialogTrigger>
        <DialogContent container={dialogHost}>
          <DialogTitle>Hosted dialog</DialogTitle>
          <DialogClose>Done</DialogClose>
        </DialogContent>
      </Dialog>
    </main>
  )
}

mount(<App />)
