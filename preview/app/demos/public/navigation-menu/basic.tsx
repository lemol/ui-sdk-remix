import { clientEntry } from "remix/component"
import { navigationMenu } from "ui-sdk-remix/navigation-menu"

const products = [
  { href: "#analytics", title: "Analytics", text: "See how people use what you ship." },
  { href: "#billing", title: "Billing", text: "Plans, invoices and taxes, done for you." },
  { href: "#auth", title: "Sign-in", text: "Passkeys, SSO and magic links." },
  { href: "#storage", title: "Storage", text: "Files and images, served fast." },
]

const resources = [
  { href: "#docs", title: "Documentation" },
  { href: "#guides", title: "Guides" },
  { href: "#changelog", title: "Changelog" },
]

export const NavigationMenuDemo = clientEntry(import.meta.url, function NavigationMenuDemo() {
  return () => (
    <navigationMenu.Context>
      <nav mix={navigationMenu.root()} aria-label="Main">
        <ul mix={navigationMenu.list()}>
          <li mix={navigationMenu.item({ value: "products" })}>
            <button mix={navigationMenu.trigger({ value: "products" })}>Products</button>
          </li>
          <li mix={navigationMenu.item({ value: "resources" })}>
            <button mix={navigationMenu.trigger({ value: "resources" })}>Resources</button>
          </li>
          <li mix={navigationMenu.item({ value: "pricing" })}>
            <a href="#pricing" mix={navigationMenu.link()}>
              Pricing
            </a>
          </li>
          <div mix={navigationMenu.indicator()} />
        </ul>
        {/* One box the open panel shows in: each content is written inside it, and only the open one shows. */}
        <div mix={navigationMenu.viewport()}>
          <div mix={navigationMenu.content({ value: "products" })}>
            <ul>
              {products.map((product) => (
                <li key={product.href}>
                  <a href={product.href} mix={navigationMenu.link()}>
                    <span>{product.title}</span>
                    <span>{product.text}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <div mix={navigationMenu.content({ value: "resources" })}>
            <ul>
              {resources.map((resource) => (
                <li key={resource.href}>
                  <a href={resource.href} mix={navigationMenu.link()}>
                    {resource.title}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </nav>
    </navigationMenu.Context>
  )
})
