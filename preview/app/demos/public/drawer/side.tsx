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
      <DrawerTrigger>Open navigation</DrawerTrigger>
      <DrawerBackdrop />
      <DrawerContent>
        <DrawerTitle>Mail</DrawerTitle>
        <DrawerDescription>Swipe left to close.</DrawerDescription>
        <nav style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }} aria-label="Folders">
          {links.map((link) => (
            <a key={link} href={`#${link.toLowerCase()}`}>
              {link}
            </a>
          ))}
        </nav>
        <DrawerClose>Close</DrawerClose>
      </DrawerContent>
    </Drawer>
  )
})
