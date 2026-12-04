import { clientEntry, type Handle, type RemixNode } from "remix/component"
import { toggle, toggleGroup, type ToggleGroupApi } from "ui-sdk-remix/toggle"

const alignments = [
  { value: "left", label: "Align left", path: "M2 3.5h12M2 6.5h8M2 9.5h12M2 12.5h8" },
  { value: "center", label: "Align center", path: "M2 3.5h12M4 6.5h8M2 9.5h12M4 12.5h8" },
  { value: "right", label: "Align right", path: "M2 3.5h12M6 6.5h8M2 9.5h12M6 12.5h8" },
]

const marks = [
  { value: "bold", label: "Bold", text: <b>B</b> },
  { value: "italic", label: "Italic", text: <i>I</i> },
  { value: "underline", label: "Underline", text: <u>U</u> },
]

/** A toggle that joins the nearest group: `group` hands it the group's api, through a getter that keeps its identity. */
function GroupToggle(handle: Handle<{ value: string; label: string; children: RemixNode }>) {
  let group: (() => ToggleGroupApi) | undefined
  return () => {
    const nearest = toggleGroup.read(handle)
    group ??= () => nearest.api
    return (
      <toggle.Context value={handle.props.value} group={group}>
        <button aria-label={handle.props.label} mix={toggle.root()}>
          {handle.props.children}
        </button>
      </toggle.Context>
    )
  }
}

export const ToggleGroupDemo = clientEntry(import.meta.url, function ToggleGroupDemo(handle: Handle) {
  let align = ["left"]
  let formats = ["bold"]
  return () => (
    <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem", width: "min(100%, 20rem)" }}>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem" }}>
        <toggleGroup.Context value={align}>
          <div
            aria-label="Text alignment"
            mix={[
              toggleGroup.group(),
              toggleGroup.onValueChange((event) => {
                align = event.value
                handle.update()
              }),
            ]}
          >
            {alignments.map((option) => (
              <GroupToggle key={option.value} value={option.value} label={option.label}>
                <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">
                  <path d={option.path} />
                </svg>
              </GroupToggle>
            ))}
          </div>
        </toggleGroup.Context>
        <toggleGroup.Context multiple value={formats}>
          <div
            aria-label="Text formatting"
            mix={[
              toggleGroup.group(),
              toggleGroup.onValueChange((event) => {
                formats = event.value
                handle.update()
              }),
            ]}
          >
            {marks.map((mark) => (
              <GroupToggle key={mark.value} value={mark.value} label={mark.label}>
                {mark.text}
              </GroupToggle>
            ))}
          </div>
        </toggleGroup.Context>
      </div>
      <p
        style={{
          margin: 0,
          textAlign: align[0] as "left",
          fontWeight: formats.includes("bold") ? 600 : 400,
          fontStyle: formats.includes("italic") ? "italic" : "normal",
          textDecoration: formats.includes("underline") ? "underline" : "none",
        }}
      >
        The quick brown fox jumps over the lazy dog.
      </p>
    </div>
  )
})
