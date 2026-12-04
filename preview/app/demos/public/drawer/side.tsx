import { clientEntry } from "remix/component"
import { drawer } from "ui-sdk-remix/drawer"

const links = ["Inbox", "Drafts", "Sent", "Archive", "Trash"]

export const DrawerSide = clientEntry(import.meta.url, function DrawerSide() {
  return () => (
    <drawer.Context side="left">
      <button mix={drawer.trigger()}>Open navigation</button>
      <div mix={drawer.backdrop()} />
      <div mix={drawer.viewport()}>
        <div mix={drawer.content()}>
          <h2 mix={drawer.title()}>Mail</h2>
          <p mix={drawer.description()}>Swipe left to close.</p>
          <nav style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }} aria-label="Folders">
            {links.map((link) => (
              <a key={link} href={`#${link.toLowerCase()}`}>
                {link}
              </a>
            ))}
          </nav>
          <button mix={drawer.close()}>Close</button>
        </div>
      </div>
    </drawer.Context>
  )
})
