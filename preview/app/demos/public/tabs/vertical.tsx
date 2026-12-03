import { clientEntry, type Handle } from "remix/component"
import { Tabs, TabsList, TabsPanel, TabsTab } from "ui-sdk-remix/tabs"

const sections = [
  { value: "profile", label: "Profile", text: "Your name, photo and bio, shown on everything you publish." },
  { value: "email", label: "Email", text: "Where notifications go, and how often you get a digest." },
  { value: "billing", label: "Billing", text: "Your plan, card on file and past invoices.", disabled: true },
  { value: "security", label: "Security", text: "Passkeys, two-factor authentication and active sessions." },
]

export const TabsVertical = clientEntry(import.meta.url, function TabsVertical(handle: Handle) {
  let value = "profile"

  return () => (
    <Tabs
      class="tabs tabs-vertical"
      orientation="vertical"
      activation="manual"
      value={value}
      onValueChange={(next) => {
        value = next as string
        handle.update()
      }}
    >
      <TabsList class="tabs-list" aria-label="Settings">
        {sections.map((section) => (
          <TabsTab key={section.value} class="tabs-tab" value={section.value} disabled={section.disabled}>
            {section.label}
          </TabsTab>
        ))}
      </TabsList>
      {sections.map((section) => (
        <TabsPanel key={section.value} class="tabs-panel" value={section.value}>
          <h3>{section.label}</h3>
          <p>{section.text}</p>
        </TabsPanel>
      ))}
    </Tabs>
  )
})
