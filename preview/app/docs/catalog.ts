/** A component's page: its `ui-sdk-remix/<slug>` entry, title and summary. */
export type CatalogEntry = {
  slug: string
  title: string
  description: string
}

/** Every component page, in the sidebar's order. */
export const catalog: CatalogEntry[] = [
  { slug: "accordion", title: "Accordion", description: "Stacked sections that open and close from their headings." },
  { slug: "alert-dialog", title: "Alert Dialog", description: "Asks the user to confirm before something important happens." },
  { slug: "autocomplete", title: "Autocomplete", description: "Suggests completions while the user types free text." },
  { slug: "avatar", title: "Avatar", description: "A picture of a person, with a fallback while it loads or when it fails." },
  { slug: "button", title: "Button", description: "Runs an action, shows that it's pending, and stays focusable when disabled." },
  { slug: "calendar", title: "Calendar", description: "A month grid to pick a date, several dates, or a range." },
  { slug: "carousel", title: "Carousel", description: "Slides on native scrolling, with buttons, indicators and optional autoplay." },
  { slug: "checkbox", title: "Checkbox", description: "Turns an option on or off, alone or in a group with a parent." },
  { slug: "collapsible", title: "Collapsible", description: "One panel that shows and hides from a trigger." },
  { slug: "color-picker", title: "Color Picker", description: "Picks a color from an area, channel sliders, a text field or swatches." },
  { slug: "combobox", title: "Combobox", description: "A text field that filters a list and picks one value or several." },
  { slug: "command", title: "Command", description: "A searchable list of commands, with pages for nested choices." },
  { slug: "date-input", title: "Date Input", description: "Types a date segment by segment, in the user's locale." },
  { slug: "date-picker", title: "Date Picker", description: "A date field with a calendar popup, for one date or a range." },
  { slug: "dialog", title: "Dialog", description: "A window over the page for a focused task." },
  { slug: "drawer", title: "Drawer", description: "A panel that slides in from an edge, and can be dragged away." },
  { slug: "field", title: "Field", description: "Ties a control to its label, description and error messages." },
  { slug: "file-input", title: "File Input", description: "Picks, drops or pastes files, checks them, and submits them with a form." },
  { slug: "hover-card", title: "Hover Card", description: "Previews what a link points to when it's hovered or focused." },
  { slug: "image-cropper", title: "Image Cropper", description: "Selects part of an image by dragging, resizing, panning and zooming." },
  { slug: "input", title: "Input", description: "A text field with an optional clear button." },
  { slug: "label", title: "Label", description: "Names a control; pressing it focuses or toggles the control." },
  { slug: "listbox", title: "Listbox", description: "An always-visible list to choose one option or several." },
  { slug: "menu", title: "Menu", description: "Actions and settings in a popup, from a button or a right-click." },
  { slug: "menubar", title: "Menubar", description: "A row of application menus, reached with one Tab stop." },
  { slug: "meter", title: "Meter", description: "Shows a measurement within a known range, like disk usage." },
  { slug: "navigation-menu", title: "Navigation Menu", description: "Site navigation with panels of links that open from triggers." },
  { slug: "number-input", title: "Number Input", description: "Types, steps and scrubs a number, formatted for the locale." },
  { slug: "otp-input", title: "OTP Input", description: "One-time codes with paste and autofill, one slot per character." },
  { slug: "pagination", title: "Pagination", description: "Moves between pages with buttons or links." },
  { slug: "password-input", title: "Password Input", description: "A password field that can show what was typed." },
  { slug: "popover", title: "Popover", description: "Rich content in a popup beside its trigger." },
  { slug: "preferences", title: "Preferences", description: "Applies the user's settings, like theme or motion, as data attributes." },
  { slug: "progress", title: "Progress", description: "Shows how far a task has gone, or that it's still running." },
  { slug: "radio", title: "Radio", description: "Picks one option from a group, moving between them with the arrow keys." },
  { slug: "rating", title: "Rating", description: "A score in stars, whole or half, previewed on hover." },
  { slug: "resizable", title: "Resizable", description: "Panels that resize and collapse from handles between them." },
  { slug: "scroll-area", title: "Scroll Area", description: "Native scrolling with custom scrollbars and edge shadows." },
  { slug: "segmented-control", title: "Segmented Control", description: "Picks one option from a row of buttons, with a sliding indicator." },
  { slug: "select", title: "Select", description: "Picks one value or several from a popup list." },
  { slug: "separator", title: "Separator", description: "A horizontal or vertical dividing line." },
  { slug: "slider", title: "Slider", description: "Picks a number or a range by dragging thumbs or with the keyboard." },
  { slug: "switch", title: "Switch", description: "Turns a setting on or off right away." },
  { slug: "tabs", title: "Tabs", description: "Panels behind a row of tabs, one shown at a time." },
  { slug: "textarea", title: "Textarea", description: "Multi-line text that grows with its content." },
  { slug: "time-input", title: "Time Input", description: "Types a time segment by segment, in the user's clock format." },
  { slug: "timeline", title: "Timeline", description: "Events in order, like an activity feed or an order's progress." },
  { slug: "toast", title: "Toast", description: "Brief notifications that can carry actions and time out." },
  { slug: "toggle", title: "Toggle", description: "A button that stays pressed, alone or in a group." },
  { slug: "token-input", title: "Token Input", description: "Text with tokens inside it, like mentions, tags or files." },
  { slug: "toolbar", title: "Toolbar", description: "Groups controls behind one Tab stop, moved through with the arrow keys." },
  { slug: "tooltip", title: "Tooltip", description: "A short label or hint on hover and focus." },
  { slug: "tree", title: "Tree", description: "A hierarchy of items with branches that expand and collapse." },
  { slug: "trigger-menu", title: "Trigger Menu", description: "Suggestions that open at the caret when a character like @ or / is typed." },
  { slug: "waterfall", title: "Waterfall", description: "Spans on a shared time axis, like network requests or traces." },
]

export function findEntry(slug: string) {
  return catalog.find((entry) => entry.slug === slug)
}

/** The pages before and after `slug`, for the pager. */
export function neighbors(slug: string) {
  const index = catalog.findIndex((entry) => entry.slug === slug)
  return { previous: catalog[index - 1], next: catalog[index + 1] }
}
