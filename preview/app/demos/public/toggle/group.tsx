import { clientEntry, type Handle } from "remix/component"
import { Toggle, ToggleGroup } from "ui-sdk-remix/toggle"

const alignments = [
  { value: "left", label: "Align left", path: "M2 3.5h12M2 6.5h8M2 9.5h12M2 12.5h8" },
  { value: "center", label: "Align center", path: "M2 3.5h12M4 6.5h8M2 9.5h12M4 12.5h8" },
  { value: "right", label: "Align right", path: "M2 3.5h12M6 6.5h8M2 9.5h12M6 12.5h8" },
]

const marks = [
  { value: "bold", label: "Bold", text: "B" },
  { value: "italic", label: "Italic", text: "I" },
  { value: "underline", label: "Underline", text: "U" },
]

export const ToggleGroupDemo = clientEntry(import.meta.url, function ToggleGroupDemo(handle: Handle) {
  let align = ["left"]
  let formats = ["bold"]
  return () => (
    <div class="toggle-demo">
      <div class="toggle-bar">
        <ToggleGroup
          class="toggle-group"
          aria-label="Text alignment"
          value={align}
          onValueChange={(value) => {
            align = value
            handle.update()
          }}
        >
          {alignments.map((option) => (
            <Toggle key={option.value} value={option.value} class="toggle" aria-label={option.label}>
              <svg viewBox="0 0 16 16" aria-hidden="true">
                <path d={option.path} />
              </svg>
            </Toggle>
          ))}
        </ToggleGroup>
        <ToggleGroup
          class="toggle-group"
          aria-label="Text formatting"
          multiple
          value={formats}
          onValueChange={(value) => {
            formats = value
            handle.update()
          }}
        >
          {marks.map((mark) => (
            <Toggle key={mark.value} value={mark.value} class={`toggle toggle-${mark.value}`} aria-label={mark.label}>
              {mark.text}
            </Toggle>
          ))}
        </ToggleGroup>
      </div>
      <p
        class="toggle-sample"
        style={{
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
