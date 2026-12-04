import { clientEntry } from "remix/component"
import { tabs } from "ui-sdk-remix/tabs"

export const TabsDemo = clientEntry(import.meta.url, function TabsDemo() {
  return () => (
    <tabs.Context defaultValue="overview">
      <div mix={tabs.root()} style={{ width: "min(100%, 28rem)" }}>
        <div mix={tabs.list()} aria-label="Project">
          <button mix={tabs.tab({ value: "overview" })}>Overview</button>
          <button mix={tabs.tab({ value: "activity" })}>Activity</button>
          <button mix={tabs.tab({ value: "settings" })}>Settings</button>
        </div>
        <div mix={tabs.panel({ value: "overview" })}>
          <h3>Overview</h3>
          <p>Three deployments today, all healthy. The last one went out 12 minutes ago.</p>
        </div>
        <div mix={tabs.panel({ value: "activity" })}>
          <h3>Activity</h3>
          <ul>
            <li>Ada merged “Fix the date picker's month header”</li>
            <li>Grace opened “Add a waterfall view”</li>
            <li>Linus commented on “Speed up the asset server”</li>
          </ul>
        </div>
        <div mix={tabs.panel({ value: "settings" })}>
          <h3>Settings</h3>
          <p>Rename the project, move it to another team, or archive it.</p>
        </div>
      </div>
    </tabs.Context>
  )
})
