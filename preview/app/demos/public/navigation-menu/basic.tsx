import { clientEntry } from "remix/component"
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuIndicator,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
  NavigationMenuViewport,
} from "ui-sdk-remix/navigation-menu"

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
    <NavigationMenu class="nav" aria-label="Main">
      <NavigationMenuList class="nav-list">
        <NavigationMenuItem value="products">
          <NavigationMenuTrigger class="nav-trigger">Products</NavigationMenuTrigger>
          <NavigationMenuContent class="nav-content">
            <ul class="nav-grid">
              {products.map((product) => (
                <li key={product.href}>
                  <NavigationMenuLink class="nav-card" href={product.href}>
                    <strong>{product.title}</strong>
                    <span>{product.text}</span>
                  </NavigationMenuLink>
                </li>
              ))}
            </ul>
          </NavigationMenuContent>
        </NavigationMenuItem>
        <NavigationMenuItem value="resources">
          <NavigationMenuTrigger class="nav-trigger">Resources</NavigationMenuTrigger>
          <NavigationMenuContent class="nav-content">
            <ul class="nav-links">
              {resources.map((resource) => (
                <li key={resource.href}>
                  <NavigationMenuLink class="nav-link" href={resource.href}>
                    {resource.title}
                  </NavigationMenuLink>
                </li>
              ))}
            </ul>
          </NavigationMenuContent>
        </NavigationMenuItem>
        <NavigationMenuItem value="pricing">
          <NavigationMenuLink class="nav-trigger" href="#pricing">
            Pricing
          </NavigationMenuLink>
        </NavigationMenuItem>
        <NavigationMenuIndicator class="nav-indicator" />
      </NavigationMenuList>
      <NavigationMenuViewport class="nav-viewport" />
    </NavigationMenu>
  )
})
