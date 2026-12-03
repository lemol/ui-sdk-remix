import { clientEntry } from "remix/component"
import {
  Drawer,
  DrawerBackdrop,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerTitle,
  DrawerTrigger,
} from "ui-sdk-remix/drawer"

const links = ["Inbox", "Drafts", "Sent", "Archive", "Trash"]

export const DrawerSide = clientEntry(import.meta.url, function DrawerSide() {
  return () => (
    <Drawer side="left">
      <DrawerTrigger class="drawer-trigger">Open navigation</DrawerTrigger>
      <DrawerBackdrop class="drawer-backdrop" />
      <DrawerContent class="drawer-content drawer-left">
        <div class="drawer-inner">
          <DrawerTitle class="drawer-title">Mail</DrawerTitle>
          <DrawerDescription class="drawer-description">Swipe left to close.</DrawerDescription>
          <nav class="drawer-nav" aria-label="Folders">
            {links.map((link) => (
              <a key={link} href={`#${link.toLowerCase()}`}>
                {link}
              </a>
            ))}
          </nav>
          <DrawerClose class="drawer-button">Close</DrawerClose>
        </div>
      </DrawerContent>
    </Drawer>
  )
})
