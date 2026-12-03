import { clientEntry, on, type Handle } from "remix/component"
import { Toggle, ToggleGroup } from "ui-sdk-remix/toggle"
import { Toolbar, ToolbarButton, ToolbarGroup, ToolbarInput, ToolbarLink, ToolbarSeparator } from "ui-sdk-remix/toolbar"

const icon = (path: string) => (
  <svg viewBox="0 0 16 16" aria-hidden="true">
    <path d={path} fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />
  </svg>
)

const alignments = [
  { value: "left", label: "Align left", path: "M2.5 4h11M2.5 8h7M2.5 12h9" },
  { value: "center", label: "Align center", path: "M2.5 4h11M4.5 8h7M3.5 12h9" },
  { value: "right", label: "Align right", path: "M2.5 4h11M6.5 8h7M4.5 12h9" },
]

export const ToolbarDemo = clientEntry(import.meta.url, function ToolbarDemo(handle: Handle) {
  let bold = true
  let italic = false
  let align = "left"
  let size = 16
  let saved = false

  return () => (
    <div class="toolbar-demo">
      <Toolbar class="toolbar" aria-label="Formatting">
        <ToolbarGroup class="toolbar-group" aria-label="Style">
          <Toggle
            class="toolbar-button"
            aria-label="Bold"
            pressed={bold}
            onPressedChange={(pressed) => {
              bold = pressed
              handle.update()
            }}
          >
            {icon("M4.5 3h4.5a2.5 2.5 0 0 1 0 5H4.5zM4.5 8h5a2.5 2.5 0 0 1 0 5h-5z")}
          </Toggle>
          <Toggle
            class="toolbar-button"
            aria-label="Italic"
            pressed={italic}
            onPressedChange={(pressed) => {
              italic = pressed
              handle.update()
            }}
          >
            {icon("M7 3h5M4 13h5M10 3 6.5 13")}
          </Toggle>
        </ToolbarGroup>
        <ToolbarSeparator class="toolbar-separator" />
        <ToggleGroup
          class="toolbar-group"
          aria-label="Alignment"
          value={[align]}
          onValueChange={(value) => {
            align = value[0] ?? align
            handle.update()
          }}
        >
          {alignments.map((item) => (
            <Toggle key={item.value} value={item.value} class="toolbar-button" aria-label={item.label}>
              {icon(item.path)}
            </Toggle>
          ))}
        </ToggleGroup>
        <ToolbarSeparator class="toolbar-separator" />
        <ToolbarInput
          class="toolbar-input"
          aria-label="Font size"
          type="number"
          min={10}
          max={32}
          defaultValue={String(size)}
          mix={on("input", (event) => {
            size = Number(event.currentTarget.value) || size
            handle.update()
          })}
        />
        <ToolbarSeparator class="toolbar-separator" />
        <ToolbarLink class="toolbar-link" href="#toolbar-help">
          Help
        </ToolbarLink>
        <ToolbarButton
          class="toolbar-button toolbar-primary"
          mix={on("click", () => {
            saved = true
            handle.update()
          })}
        >
          {saved ? "Saved" : "Save"}
        </ToolbarButton>
      </Toolbar>
      <p
        class="toolbar-preview"
        style={{
          fontWeight: bold ? 650 : 400,
          fontStyle: italic ? "italic" : "normal",
          textAlign: align as "left",
          fontSize: `${size}px`,
        }}
      >
        The quick brown fox jumps over the lazy dog.
      </p>
    </div>
  )
})
