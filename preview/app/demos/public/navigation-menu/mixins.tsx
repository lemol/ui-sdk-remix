import { clientEntry, css, type Handle } from "remix/component"
import { navigationMenu } from "ui-sdk-remix/navigation-menu"

const links = css({ display: "grid", gap: "0.25rem", margin: 0, padding: 0, listStyle: "none", minWidth: "14rem" })

const sections = [
  {
    value: "learn",
    label: "Learn",
    links: [
      { href: "#tutorial", title: "Tutorial" },
      { href: "#concepts", title: "Core concepts" },
      { href: "#recipes", title: "Recipes" },
    ],
  },
  {
    value: "reference",
    label: "Reference",
    links: [
      { href: "#components", title: "Components" },
      { href: "#mixins", title: "Mixins" },
      { href: "#events", title: "Events" },
    ],
  },
]

export const NavigationMenuMixins = clientEntry(import.meta.url, function NavigationMenuMixins(handle: Handle) {
  let open = ""

  return () => (
    <div style={{ display: "grid", justifyItems: "center", gap: "1rem" }}>
      <navigationMenu.Context>
        <nav
          aria-label="Docs"
          mix={[
            navigationMenu.root(),
            navigationMenu.onValueChange((event) => {
              open = String(event.value ?? "")
              handle.update()
            }),
          ]}
        >
          <ul mix={navigationMenu.list()}>
            {sections.map((section) => (
              <navigationMenu.ItemContext key={section.value} value={section.value}>
                <li mix={navigationMenu.item()}>
                  <button mix={navigationMenu.trigger()}>{section.label}</button>
                  <div mix={navigationMenu.content({ sideOffset: 6 })}>
                    <ul mix={links}>
                      {section.links.map((link) => (
                        <li key={link.href}>
                          <a href={link.href} mix={navigationMenu.link()}>
                            {link.title}
                          </a>
                        </li>
                      ))}
                    </ul>
                  </div>
                </li>
              </navigationMenu.ItemContext>
            ))}
            <navigationMenu.ItemContext value="mixins-demo">
              <li mix={navigationMenu.item()}>
                <a href="#the-remix-way" mix={navigationMenu.link({ current: true })}>
                  The Remix way
                </a>
              </li>
            </navigationMenu.ItemContext>
            <div mix={navigationMenu.indicator()} />
          </ul>
        </nav>
      </navigationMenu.Context>
      <small aria-live="polite">{open ? `Open: ${open}` : "No panel open"}</small>
    </div>
  )
})
