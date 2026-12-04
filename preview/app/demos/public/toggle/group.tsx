import { clientEntry, type Handle } from "remix/component"
import { Toggle, ToggleGroup } from "ui-sdk-remix/toggle"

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

export const ToggleGroupDemo = clientEntry(import.meta.url, function ToggleGroupDemo(handle: Handle) {
  let align = ["left"]
  let formats = ["bold"]
  return () => (
    <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem", width: "min(100%, 20rem)" }}>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem" }}>
        <ToggleGroup
          aria-label="Text alignment"
          value={align}
          onValueChange={(value) => {
            align = value
            handle.update()
          }}
        >
          {alignments.map((option) => (
            <Toggle key={option.value} value={option.value} aria-label={option.label}>
              <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">
                <path d={option.path} />
              </svg>
            </Toggle>
          ))}
        </ToggleGroup>
        <ToggleGroup
          aria-label="Text formatting"
          multiple
          value={formats}
          onValueChange={(value) => {
            formats = value
            handle.update()
          }}
        >
          {marks.map((mark) => (
            <Toggle key={mark.value} value={mark.value} aria-label={mark.label}>
              {mark.text}
            </Toggle>
          ))}
        </ToggleGroup>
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
