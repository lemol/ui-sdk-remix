import { clientEntry } from "remix/component"
import { Tabs, TabsList, TabsPanel, TabsTab } from "ui-sdk-remix/tabs"

export const TabsDemo = clientEntry(import.meta.url, function TabsDemo() {
  return () => (
    <Tabs defaultValue="overview" style={{ width: "min(100%, 28rem)" }}>
      <TabsList aria-label="Project">
        <TabsTab value="overview">Overview</TabsTab>
        <TabsTab value="activity">Activity</TabsTab>
        <TabsTab value="settings">Settings</TabsTab>
      </TabsList>
      <TabsPanel value="overview">
        <h3>Overview</h3>
        <p>Three deployments today, all healthy. The last one went out 12 minutes ago.</p>
      </TabsPanel>
      <TabsPanel value="activity">
        <h3>Activity</h3>
        <ul>
          <li>Ada merged “Fix the date picker's month header”</li>
          <li>Grace opened “Add a waterfall view”</li>
          <li>Linus commented on “Speed up the asset server”</li>
        </ul>
      </TabsPanel>
      <TabsPanel value="settings">
        <h3>Settings</h3>
        <p>Rename the project, move it to another team, or archive it.</p>
      </TabsPanel>
    </Tabs>
  )
})
