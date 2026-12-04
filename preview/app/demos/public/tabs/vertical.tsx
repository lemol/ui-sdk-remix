import { clientEntry, type Handle } from "remix/component"
import { tabs } from "ui-sdk-remix/tabs"

const sections = [
  { value: "profile", label: "Profile", text: "Your name, photo and bio, shown on everything you publish." },
  { value: "email", label: "Email", text: "Where notifications go, and how often you get a digest." },
  { value: "billing", label: "Billing", text: "Your plan, card on file and past invoices.", disabled: true },
  { value: "security", label: "Security", text: "Passkeys, two-factor authentication and active sessions." },
]

export const TabsVertical = clientEntry(import.meta.url, function TabsVertical(handle: Handle) {
  let value = "profile"

  return () => (
    <tabs.Context
      orientation="vertical"
      activation="manual"
      value={value}
      onValueChange={(next) => {
        // Controlled: the value follows this component's state.
        value = next as string
        handle.update()
      }}
    >
      <div mix={tabs.root()} style={{ width: "min(100%, 32rem)" }}>
        <div mix={tabs.list()} aria-label="Settings">
          {sections.map((section) => (
            <button key={section.value} mix={tabs.tab({ value: section.value, disabled: section.disabled })}>
              {section.label}
            </button>
          ))}
        </div>
        {sections.map((section) => (
          <div key={section.value} mix={tabs.panel({ value: section.value })}>
            <h3>{section.label}</h3>
            <p>{section.text}</p>
          </div>
        ))}
      </div>
    </tabs.Context>
  )
})
