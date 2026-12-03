import { clientEntry } from "remix/component"
import { Tabs, TabsIndicator, TabsList, TabsPanel, TabsTab } from "ui-sdk-remix/tabs"

export const TabsDemo = clientEntry(import.meta.url, function TabsDemo() {
  return () => (
    <Tabs class="tabs" defaultValue="overview">
      <TabsList class="tabs-list" aria-label="Project">
        <TabsTab class="tabs-tab" value="overview">
          Overview
        </TabsTab>
        <TabsTab class="tabs-tab" value="activity">
          Activity
        </TabsTab>
        <TabsTab class="tabs-tab" value="settings">
          Settings
        </TabsTab>
        <TabsIndicator class="tabs-indicator" />
      </TabsList>
      <TabsPanel class="tabs-panel" value="overview">
        <h3>Overview</h3>
        <p>Three deployments today, all healthy. The last one went out 12 minutes ago.</p>
      </TabsPanel>
      <TabsPanel class="tabs-panel" value="activity">
        <h3>Activity</h3>
        <ul>
          <li>Ada merged “Fix the date picker's month header”</li>
          <li>Grace opened “Add a waterfall view”</li>
          <li>Linus commented on “Speed up the asset server”</li>
        </ul>
      </TabsPanel>
      <TabsPanel class="tabs-panel" value="settings">
        <h3>Settings</h3>
        <p>Rename the project, move it to another team, or archive it.</p>
      </TabsPanel>
    </Tabs>
  )
})
