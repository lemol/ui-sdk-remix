import { clientEntry, on, type Handle, type RemixNode } from "remix/component"
import { toggle, toggleGroup, type ToggleGroupApi } from "ui-sdk-remix/toggle"
import { toolbar, toolbarScope } from "ui-sdk-remix/toolbar"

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


type ToggleProps = { label: string; pressed: boolean; onPress: (pressed: boolean) => void; children: RemixNode }

/** A toggle that joins the toolbar's arrow keys: `toolbarScope(handle)` is its `toolbar` option. */
function ToolbarToggle(handle: Handle<ToggleProps>) {
  return () => (
    <toggle.Context pressed={handle.props.pressed} toolbar={toolbarScope(handle)}>
      <button
        aria-label={handle.props.label}
        mix={[toggle.root(), toggle.onPressedChange((event) => handle.props.onPress(event.value))]}
      >
        {handle.props.children}
      </button>
    </toggle.Context>
  )
}

/** A toggle in the nearest group, which joins the toolbar too: `group` hands it the group's api. */
function GroupToggle(handle: Handle<{ value: string; label: string; children: RemixNode }>) {
  let group: (() => ToggleGroupApi) | undefined
  return () => {
    const nearest = toggleGroup.read(handle)
    group ??= () => nearest.api
    return (
      <toggle.Context value={handle.props.value} group={group} toolbar={toolbarScope(handle)}>
        <button aria-label={handle.props.label} mix={toggle.root()}>
          {handle.props.children}
        </button>
      </toggle.Context>
    )
  }
}

/** The alignment toggle group, joined to the toolbar's arrow keys instead of keeping its own. */
function Alignment(handle: Handle<{ value: string; onChange: (value: string) => void }>) {
  return () => (
    <toggleGroup.Context value={[handle.props.value]} toolbar={toolbarScope(handle)}>
      <div
        aria-label="Alignment"
        mix={[toggleGroup.group(), toggleGroup.onValueChange((event) => handle.props.onChange(event.value[0] ?? handle.props.value))]}
      >
        {alignments.map((item) => (
          <GroupToggle key={item.value} value={item.value} label={item.label}>
            {icon(item.path)}
          </GroupToggle>
        ))}
      </div>
    </toggleGroup.Context>
  )
}

export const ToolbarDemo = clientEntry(import.meta.url, function ToolbarDemo(handle: Handle) {
  let bold = true
  let italic = false
  let align = "left"
  let size = 16
  let saved = false

  return () => (
    <div>
      <toolbar.Context>
        <div aria-label="Formatting" mix={toolbar.root()}>
          <toolbar.GroupContext>
            <div aria-label="Style" mix={toolbar.group()}>
              <ToolbarToggle
                label="Bold"
                pressed={bold}
                onPress={(pressed) => {
                  bold = pressed
                  handle.update()
                }}
              >
                {icon("M4.5 3h4.5a2.5 2.5 0 0 1 0 5H4.5zM4.5 8h5a2.5 2.5 0 0 1 0 5h-5z")}
              </ToolbarToggle>
              <ToolbarToggle
                label="Italic"
                pressed={italic}
                onPress={(pressed) => {
                  italic = pressed
                  handle.update()
                }}
              >
                {icon("M7 3h5M4 13h5M10 3 6.5 13")}
              </ToolbarToggle>
            </div>
          </toolbar.GroupContext>
          <div mix={toolbar.separator()} />
          <Alignment
            value={align}
            onChange={(value) => {
              align = value
              handle.update()
            }}
          />
          <div mix={toolbar.separator()} />
          <input
            aria-label="Font size"
            type="number"
            min={10}
            max={32}
            defaultValue={String(size)}
            mix={[
              toolbar.input(),
              on("input", (event) => {
                size = Number(event.currentTarget.value) || size
                handle.update()
              }),
            ]}
          />
          <div mix={toolbar.separator()} />
          <a href="#toolbar-help" mix={toolbar.link()}>
            Help
          </a>
          <button
            data-variant="solid"
            mix={[
              toolbar.button(),
              on("click", () => {
                saved = true
                handle.update()
              }),
            ]}
          >
            {saved ? "Saved" : "Save"}
          </button>
        </div>
      </toolbar.Context>
      <p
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
