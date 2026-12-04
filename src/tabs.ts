import { tabs as tabsPrimitive } from "@ui-sdk/core/tabs"
import { createMixins, createParts } from "./primitive.tsx"

/**
 * The tabs, the Remix way: `tabs.Context` owns the behavior, each part is a
 * mixin on an element you write, and changes are DOM events. The components
 * below are made from it. @stable
 */
export const tabs = createMixins(tabsPrimitive)

const parts = createParts(tabs, {
  root: "div",
  list: "div",
  tab: "button",
  "tab-icon": "span",
  indicator: "span",
  panel: "div",
})

/** Panels shown one at a time, picked by their tabs. @stable */
export const Tabs = parts.Root
/** The tabs' container, which moves focus between them with the arrow keys. @stable */
export const TabsList = parts.List
/** One tab. Its `value` names its panel. @stable */
export const TabsTab = parts.Tab
/** An icon inside a tab. @stable */
export const TabsTabIcon = parts.TabIcon
/** A marker that follows the selected tab, through CSS variables. @stable */
export const TabsIndicator = parts.Indicator
/** The content for the tab with the same `value`. @stable */
export const TabsPanel = parts.Panel

export { createTabsController } from "@ui-sdk/core/tabs"
export type * from "@ui-sdk/core/tabs"
